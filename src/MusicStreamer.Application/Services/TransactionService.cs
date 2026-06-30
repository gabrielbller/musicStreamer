using Microsoft.Extensions.Options;
using MusicStreamer.Application.Common.Settings;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Exceptions;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Domain.Services;

namespace MusicStreamer.Application.Services;

public class TransactionService : ITransactionService
{
    private readonly IUserRepository _users;
    private readonly ITransactionRepository _transactions;
    private readonly ISubscriptionRepository _subscriptions;
    private readonly ITransactionAuthorizationPolicy _policy;
    private readonly INotificationService _notifications;
    private readonly IUnitOfWork _uow;
    private readonly TransactionLimits _limits;

    public TransactionService(
        IUserRepository users,
        ITransactionRepository transactions,
        ISubscriptionRepository subscriptions,
        ITransactionAuthorizationPolicy policy,
        INotificationService notifications,
        IUnitOfWork uow,
        IOptions<TransactionLimits> limits)
    {
        _users = users;
        _transactions = transactions;
        _subscriptions = subscriptions;
        _policy = policy;
        _notifications = notifications;
        _uow = uow;
        _limits = limits.Value;
    }

    public async Task<TransactionResponse> AuthorizeAsync(int userId, AuthorizeTransactionRequest request, CancellationToken ct = default)
    {
        var user = await _users.GetWithSubscriptionAsync(userId, ct)
            ?? throw new NotFoundException("Usuário não encontrado.");

        var now = DateTime.UtcNow;
        var windowStart = now.AddHours(-_limits.VelocityWindowHours);

        var authorizedInWindow = await _transactions.GetAuthorizedAmountSinceAsync(userId, windowStart, ct);
        var last = await _transactions.GetLastAuthorizedAsync(userId, ct);

        var snapshot = new AccountSnapshot
        {
            IsActive = true,
            PerTransactionLimit = _limits.PerTransactionLimit,
            DailyLimit = _limits.DailyLimit,
            AuthorizedAmountInWindow = authorizedInWindow,
            LastAuthorizedAt = last?.OccurredAt,
            LastAuthorizedMerchant = last?.Merchant,
            LastAuthorizedAmount = last?.Amount
        };

        var authRequest = new AuthorizationRequest(request.Merchant.Trim(), request.Amount, now);
        var decision = _policy.Evaluate(snapshot, authRequest);

        var transaction = new Transaction
        {
            UserId = user.Id,
            SubscriptionId = request.SubscriptionId ?? user.Subscription?.Id,
            Merchant = authRequest.Merchant,
            Amount = request.Amount,
            Currency = string.IsNullOrWhiteSpace(request.Currency) ? "BRL" : request.Currency!.ToUpperInvariant(),
            OccurredAt = now
        };

        if (decision.Approved)
            transaction.Authorize(decision.AuthorizationCode!);
        else
            transaction.Decline(decision.DeclineReason!);

        await _transactions.AddAsync(transaction, ct);
        await _uow.SaveChangesAsync(ct);

        if (decision.Approved)
        {
            await _notifications.NotifyAuthorizationAsync(transaction, user, ct);

            if (user.Subscription is not null && !user.Subscription.IsActive())
            {
                user.Subscription.Activate();
                _subscriptions.Update(user.Subscription);
                await _uow.SaveChangesAsync(ct);
            }
        }

        return Map(transaction);
    }

    public async Task<IReadOnlyList<TransactionResponse>> GetMyTransactionsAsync(int userId, CancellationToken ct = default)
    {
        var list = await _transactions.GetByUserAsync(userId, ct);
        return list.Select(Map).ToList();
    }

    private static TransactionResponse Map(Transaction t)
        => new(t.Id, t.Merchant, t.Amount, t.Currency, t.Status.ToString(),
               t.AuthorizationCode, t.DeclineReason, t.OccurredAt);
}
