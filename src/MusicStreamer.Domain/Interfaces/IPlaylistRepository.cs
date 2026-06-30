using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Domain.Interfaces;

public interface IPlaylistRepository : IRepository<Playlist>
{
    Task<IReadOnlyList<Playlist>> GetByUserAsync(int userId, CancellationToken ct = default);

    Task<Playlist?> GetWithSongsAsync(int playlistId, CancellationToken ct = default);
}
