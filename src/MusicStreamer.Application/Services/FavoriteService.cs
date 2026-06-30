using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Enums;
using MusicStreamer.Domain.Exceptions;
using MusicStreamer.Domain.Interfaces;

namespace MusicStreamer.Application.Services;

public class FavoriteService : IFavoriteService
{
    private readonly IFavoriteRepository _favorites;
    private readonly ISongRepository _songs;
    private readonly IBandRepository _bands;
    private readonly IUnitOfWork _uow;

    public FavoriteService(
        IFavoriteRepository favorites, ISongRepository songs, IBandRepository bands, IUnitOfWork uow)
    {
        _favorites = favorites;
        _songs = songs;
        _bands = bands;
        _uow = uow;
    }

    public async Task<FavoriteResponse> AddAsync(int userId, AddFavoriteRequest request, CancellationToken ct = default)
    {
        var type = ParseType(request.Type);

        var existing = await _favorites.GetExistingAsync(userId, type, request.TargetId, ct);
        if (existing is not null)
            return await MapAsync(existing, ct);

        var favorite = new Favorite { UserId = userId, Type = type };

        if (type == FavoriteType.Song)
        {
            var song = await _songs.GetWithAlbumAsync(request.TargetId, ct)
                ?? throw new NotFoundException("Música não encontrada.");
            favorite.SongId = song.Id;
        }
        else
        {
            var band = await _bands.GetByIdAsync(request.TargetId, ct)
                ?? throw new NotFoundException("Banda não encontrada.");
            favorite.BandId = band.Id;
        }

        await _favorites.AddAsync(favorite, ct);
        await _uow.SaveChangesAsync(ct);

        return await MapAsync(favorite, ct);
    }

    public async Task RemoveAsync(int userId, int favoriteId, CancellationToken ct = default)
    {
        var favorite = await _favorites.GetByIdAsync(favoriteId, ct);
        if (favorite is null || favorite.UserId != userId)
            throw new NotFoundException("Favorito não encontrado.");

        _favorites.Remove(favorite);
        await _uow.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<FavoriteResponse>> GetMyFavoritesAsync(int userId, CancellationToken ct = default)
    {
        var favorites = await _favorites.GetByUserAsync(userId, ct);
        return favorites.Select(f => new FavoriteResponse(
            f.Id, f.Type.ToString(), f.SongId, f.BandId, ResolveTitle(f), f.CreatedAt)).ToList();
    }

    private static FavoriteType ParseType(string type)
        => type?.Trim().ToLowerInvariant() switch
        {
            "song" or "música" or "musica" => FavoriteType.Song,
            "band" or "banda" => FavoriteType.Band,
            _ => throw new DomainException("Tipo de favorito inválido. Use 'Song' ou 'Band'.")
        };

    private async Task<FavoriteResponse> MapAsync(Favorite f, CancellationToken ct)
    {
        string title = string.Empty;
        if (f.Type == FavoriteType.Song && f.SongId is int sid)
            title = (await _songs.GetByIdAsync(sid, ct))?.Title ?? string.Empty;
        else if (f.Type == FavoriteType.Band && f.BandId is int bid)
            title = (await _bands.GetByIdAsync(bid, ct))?.Name ?? string.Empty;

        return new FavoriteResponse(f.Id, f.Type.ToString(), f.SongId, f.BandId, title, f.CreatedAt);
    }

    private static string ResolveTitle(Favorite f)
        => f.Type == FavoriteType.Song ? f.Song?.Title ?? string.Empty : f.Band?.Name ?? string.Empty;
}
