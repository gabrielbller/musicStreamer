using MusicStreamer.Application.Common.Interfaces;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Enums;
using MusicStreamer.Domain.Interfaces;

namespace MusicStreamer.Application.Services;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _notifications;
    private readonly INotificationSender _sender;
    private readonly IUnitOfWork _uow;

    public NotificationService(
        INotificationRepository notifications, INotificationSender sender, IUnitOfWork uow)
    {
        _notifications = notifications;
        _sender = sender;
        _uow = uow;
    }

    public async Task NotifyAuthorizationAsync(Transaction transaction, User cardholder, CancellationToken ct = default)
    {
        var amount = $"{transaction.Amount:0.00} {transaction.Currency}";

        var toMerchant = new Notification
        {
            TransactionId = transaction.Id,
            RecipientType = NotificationRecipientType.Merchant,
            RecipientIdentifier = transaction.Merchant,
            Message = $"Pagamento de {amount} autorizado (cód. {transaction.AuthorizationCode})."
        };

        var toCardholder = new Notification
        {
            TransactionId = transaction.Id,
            RecipientType = NotificationRecipientType.Cardholder,
            RecipientIdentifier = cardholder.Email,
            Message = $"Sua transação de {amount} em \"{transaction.Merchant}\" foi autorizada " +
                      $"(cód. {transaction.AuthorizationCode})."
        };

        await _sender.SendAsync(toMerchant, ct);
        await _sender.SendAsync(toCardholder, ct);

        await _notifications.AddAsync(toMerchant, ct);
        await _notifications.AddAsync(toCardholder, ct);
        await _uow.SaveChangesAsync(ct);
    }
}
