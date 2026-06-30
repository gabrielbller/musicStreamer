using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Domain.Interfaces;

public interface IBandRepository : IRepository<Band>
{
    Task<IReadOnlyList<Band>> SearchAsync(string term, int take, CancellationToken ct = default);

    Task<Band?> GetWithAlbumsAsync(int bandId, CancellationToken ct = default);
}
