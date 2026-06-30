using Microsoft.EntityFrameworkCore;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class SubscriptionRepository : Repository<Subscription>, ISubscriptionRepository
{
    public SubscriptionRepository(MusicStreamerDbContext context) : base(context) { }

    public Task<Subscription?> GetByUserAsync(int userId, CancellationToken ct = default)
        => Set.Include(s => s.Plan)
              .FirstOrDefaultAsync(s => s.UserId == userId, ct);
}
