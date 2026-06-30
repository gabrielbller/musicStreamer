using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly MusicStreamerDbContext _context;

    public UnitOfWork(MusicStreamerDbContext context) => _context = context;

    public Task<int> SaveChangesAsync(CancellationToken ct = default)
        => _context.SaveChangesAsync(ct);
}
