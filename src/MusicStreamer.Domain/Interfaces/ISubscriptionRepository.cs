using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Domain.Interfaces;

public interface ISubscriptionRepository : IRepository<Subscription>
{
    Task<Subscription?> GetByUserAsync(int userId, CancellationToken ct = default);
}
