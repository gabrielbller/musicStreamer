using Microsoft.EntityFrameworkCore;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class SongRepository : Repository<Song>, ISongRepository
{
    public SongRepository(MusicStreamerDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Song>> SearchAsync(string term, int take, CancellationToken ct = default)
        => await Set.AsNoTracking()
            .Include(s => s.Album)
            .ThenInclude(a => a.Band)
            .Where(s => EF.Functions.Like(s.Title, $"%{term}%"))
            .OrderBy(s => s.Title)
            .Take(take)
            .ToListAsync(ct);

    public Task<Song?> GetWithAlbumAsync(int songId, CancellationToken ct = default)
        => Set.Include(s => s.Album)
              .ThenInclude(a => a.Band)
              .FirstOrDefaultAsync(s => s.Id == songId, ct);
}
