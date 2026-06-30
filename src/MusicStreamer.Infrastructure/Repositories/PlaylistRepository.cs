using Microsoft.EntityFrameworkCore;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class PlaylistRepository : Repository<Playlist>, IPlaylistRepository
{
    public PlaylistRepository(MusicStreamerDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Playlist>> GetByUserAsync(int userId, CancellationToken ct = default)
        => await Set.AsNoTracking()
            .Include(p => p.PlaylistSongs)
            .Where(p => p.UserId == userId)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(ct);

    public Task<Playlist?> GetWithSongsAsync(int playlistId, CancellationToken ct = default)
        => Set.Include(p => p.PlaylistSongs.OrderBy(ps => ps.Position))
              .ThenInclude(ps => ps.Song)
              .ThenInclude(s => s.Album)
              .ThenInclude(a => a.Band)
              .FirstOrDefaultAsync(p => p.Id == playlistId, ct);
}
