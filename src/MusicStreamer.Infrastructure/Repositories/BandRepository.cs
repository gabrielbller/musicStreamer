using Microsoft.EntityFrameworkCore;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Interfaces;
using MusicStreamer.Infrastructure.Data;

namespace MusicStreamer.Infrastructure.Repositories;

public class BandRepository : Repository<Band>, IBandRepository
{
    public BandRepository(MusicStreamerDbContext context) : base(context) { }

    public async Task<IReadOnlyList<Band>> SearchAsync(string term, int take, CancellationToken ct = default)
        => await Set.AsNoTracking()
            .Where(b => EF.Functions.Like(b.Name, $"%{term}%")
                     || EF.Functions.Like(b.Genre, $"%{term}%"))
            .OrderBy(b => b.Name)
            .Take(take)
            .ToListAsync(ct);

    public Task<Band?> GetWithAlbumsAsync(int bandId, CancellationToken ct = default)
        => Set.Include(b => b.Albums)
              .ThenInclude(a => a.Songs)
              .FirstOrDefaultAsync(b => b.Id == bandId, ct);
}
