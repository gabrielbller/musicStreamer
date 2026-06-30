using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Exceptions;
using MusicStreamer.Domain.Interfaces;

namespace MusicStreamer.Application.Services;

public class SubscriptionService : ISubscriptionService
{
    private readonly IPlanRepository _plans;
    private readonly ISubscriptionRepository _subscriptions;
    private readonly IUserRepository _users;
    private readonly IUnitOfWork _uow;

    public SubscriptionService(
        IPlanRepository plans, ISubscriptionRepository subscriptions,
        IUserRepository users, IUnitOfWork uow)
    {
        _plans = plans;
        _subscriptions = subscriptions;
        _users = users;
        _uow = uow;
    }

    public async Task<IReadOnlyList<PlanResponse>> GetPlansAsync(CancellationToken ct = default)
    {
        var plans = await _plans.GetAllAsync(ct);
        return plans
            .OrderBy(p => p.MonthlyPrice)
            .Select(p => new PlanResponse(p.Id, p.Name, p.Type.ToString(), p.MonthlyPrice, p.MaxDevices, p.Description))
            .ToList();
    }

    public async Task<SubscriptionResponse> SubscribeAsync(int userId, SubscribeRequest request, CancellationToken ct = default)
    {
        var user = await _users.GetByIdAsync(userId, ct)
            ?? throw new NotFoundException("Usuário não encontrado.");

        var plan = await _plans.GetByIdAsync(request.PlanId, ct)
            ?? throw new NotFoundException("Plano não encontrado.");

        var subscription = await _subscriptions.GetByUserAsync(userId, ct);
        if (subscription is null)
        {
            subscription = new Subscription { UserId = user.Id, PlanId = plan.Id };
            subscription.Activate();
            await _subscriptions.AddAsync(subscription, ct);
        }
        else
        {
            subscription.PlanId = plan.Id;
            subscription.Activate();
            _subscriptions.Update(subscription);
        }

        await _uow.SaveChangesAsync(ct);

        return new SubscriptionResponse(
            subscription.Id, plan.Id, plan.Name, plan.MonthlyPrice,
            subscription.Status.ToString(), subscription.StartDate, subscription.EndDate, subscription.AutoRenew);
    }

    public async Task<SubscriptionResponse?> GetMySubscriptionAsync(int userId, CancellationToken ct = default)
    {
        var sub = await _subscriptions.GetByUserAsync(userId, ct);
        if (sub is null) return null;

        return new SubscriptionResponse(
            sub.Id, sub.PlanId, sub.Plan.Name, sub.Plan.MonthlyPrice,
            sub.Status.ToString(), sub.StartDate, sub.EndDate, sub.AutoRenew);
    }
}
