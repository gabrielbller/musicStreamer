using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Application.Interfaces;

public interface INotificationService
{
    Task NotifyAuthorizationAsync(Transaction transaction, User cardholder, CancellationToken ct = default);
}
