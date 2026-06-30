using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Application.Common.Interfaces;
public interface INotificationSender
{
    Task SendAsync(Notification notification, CancellationToken ct = default);
}
