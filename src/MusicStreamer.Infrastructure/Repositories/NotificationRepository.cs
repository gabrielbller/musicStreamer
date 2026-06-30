using Microsoft.EntityFrameworkCore;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class NotificationRepository : Repository<Notification>, INotificationRepository
{
    public NotificationRepository(MusicStreamerDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Notification>> GetByTransactionAsync(int transactionId, CancellationToken ct = default)
        => await Set.AsNoTracking()
            .Where(n => n.TransactionId == transactionId)
            .ToListAsync(ct);
}
