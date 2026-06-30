using Microsoft.EntityFrameworkCore;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Enums;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class FavoriteRepository : Repository<Favorite>, IFavoriteRepository
{
    public FavoriteRepository(MusicStreamerDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Favorite>> GetByUserAsync(int userId, CancellationToken ct = default)
        => await Set.AsNoTracking()
            .Include(f => f.Song).ThenInclude(s => s!.Album).ThenInclude(a => a.Band)
            .Include(f => f.Band)
            .Where(f => f.UserId == userId)
            .OrderByDescending(f => f.CreatedAt)
            .ToListAsync(ct);

    public Task<Favorite?> GetExistingAsync(int userId, FavoriteType type, int targetId, CancellationToken ct = default)
        => Set.FirstOrDefaultAsync(f =>
                f.UserId == userId &&
                f.Type == type &&
                ((type == FavoriteType.Song && f.SongId == targetId) ||
                 (type == FavoriteType.Band && f.BandId == targetId)), ct);
}
