using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Enums;

namespace MusicStreamer.Domain.Interfaces;

public interface IFavoriteRepository : IRepository<Favorite>
{
    Task<IReadOnlyList<Favorite>> GetByUserAsync(int userId, CancellationToken ct = default);

    Task<Favorite?> GetExistingAsync(int userId, FavoriteType type, int targetId, CancellationToken ct = default);
}
