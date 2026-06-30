using MusicStreamer.Application.DTOs;

namespace MusicStreamer.Application.Interfaces;

public interface IFavoriteService
{
    Task<FavoriteResponse> AddAsync(int userId, AddFavoriteRequest request, CancellationToken ct = default);
    Task RemoveAsync(int userId, int favoriteId, CancellationToken ct = default);
    Task<IReadOnlyList<FavoriteResponse>> GetMyFavoritesAsync(int userId, CancellationToken ct = default);
}
