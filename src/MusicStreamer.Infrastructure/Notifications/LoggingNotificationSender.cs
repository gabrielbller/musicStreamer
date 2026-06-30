using Microsoft.Extensions.Logging;
using MusicStreamer.Application.Common.Interfaces;
using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Infrastructure.Notifications;

/// <summary>
/// Implementação de envio de notificações que registra a entrega via ILogger.
/// Em produção (Azure) seria substituída por e-mail (SendGrid / Azure Communication
/// Services), push ou webhook do comerciante — bastando trocar o registro de DI.
/// </summary>
public class LoggingNotificationSender : INotificationSender
{
    private readonly ILogger<LoggingNotificationSender> _logger;

    public LoggingNotificationSender(ILogger<LoggingNotificationSender> logger) => _logger = logger;

    public Task SendAsync(Notification notification, CancellationToken ct = default)
    {
        _logger.LogInformation(
            "Notificação [{Recipient}] para {Identifier}: {Message}",
            notification.RecipientType, notification.RecipientIdentifier, notification.Message);

        notification.Delivered = true;
        return Task.CompletedTask;
    }
}
