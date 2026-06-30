using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Domain.Interfaces;

public interface ISongRepository : IRepository<Song>
{
    Task<IReadOnlyList<Song>> SearchAsync(string term, int take, CancellationToken ct = default);

    Task<Song?> GetWithAlbumAsync(int songId, CancellationToken ct = default);
}
