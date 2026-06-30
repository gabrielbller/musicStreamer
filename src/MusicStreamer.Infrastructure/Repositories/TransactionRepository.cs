using Microsoft.EntityFrameworkCore;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Enums;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class TransactionRepository : Repository<Transaction>, ITransactionRepository
{
    public TransactionRepository(MusicStreamerDbContext context) : base(context) { }

    public Task<Transaction?> GetLastAuthorizedAsync(int userId, CancellationToken ct = default)
        => Set.AsNoTracking()
              .Where(t => t.UserId == userId && t.Status == TransactionStatus.Authorized)
              .OrderByDescending(t => t.OccurredAt)
              .FirstOrDefaultAsync(ct);

    public async Task<decimal> GetAuthorizedAmountSinceAsync(int userId, DateTime since, CancellationToken ct = default)
        => await Set.AsNoTracking()
            .Where(t => t.UserId == userId
                     && t.Status == TransactionStatus.Authorized
                     && t.OccurredAt >= since)
            .SumAsync(t => (decimal?)t.Amount, ct) ?? 0m;

    public async Task<IReadOnlyList<Transaction>> GetByUserAsync(int userId, CancellationToken ct = default)
        => await Set.AsNoTracking()
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.OccurredAt)
            .ToListAsync(ct);
}
