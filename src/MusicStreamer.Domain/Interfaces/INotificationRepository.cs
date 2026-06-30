using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Domain.Interfaces;

public interface INotificationRepository : IRepository<Notification>
{
    Task<IReadOnlyList<Notification>> GetByTransactionAsync(int transactionId, CancellationToken ct = default);
}
