using MusicStreamer.Application.Common.Mapping;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Exceptions;
using MusicStreamer.Domain.Interfaces;

namespace MusicStreamer.Application.Services;

public class PlaylistService : IPlaylistService
{
    private readonly IPlaylistRepository _playlists;
    private readonly ISongRepository _songs;
    private readonly IUnitOfWork _uow;

    public PlaylistService(IPlaylistRepository playlists, ISongRepository songs, IUnitOfWork uow)
    {
        _playlists = playlists;
        _songs = songs;
        _uow = uow;
    }

    public async Task<PlaylistResponse> CreateAsync(int userId, CreatePlaylistRequest request, CancellationToken ct = default)
    {
        var playlist = new Playlist
        {
            UserId = userId,
            Name = request.Name.Trim(),
            Description = request.Description?.Trim() ?? string.Empty,
            IsPublic = request.IsPublic
        };

        await _playlists.AddAsync(playlist, ct);
        await _uow.SaveChangesAsync(ct);

        return new PlaylistResponse(playlist.Id, playlist.Name, playlist.Description, playlist.IsPublic, 0, playlist.CreatedAt);
    }

    public async Task<PlaylistResponse> UpdateAsync(int userId, int playlistId, UpdatePlaylistRequest request, CancellationToken ct = default)
    {
        var playlist = await LoadOwnedAsync(userId, playlistId, ct);
        playlist.Name = request.Name.Trim();
        playlist.Description = request.Description?.Trim() ?? string.Empty;
        playlist.IsPublic = request.IsPublic;
        _playlists.Update(playlist);
        await _uow.SaveChangesAsync(ct);

        return new PlaylistResponse(playlist.Id, playlist.Name, playlist.Description,
            playlist.IsPublic, playlist.PlaylistSongs.Count, playlist.CreatedAt);
    }

    public async Task<IReadOnlyList<PlaylistResponse>> GetMyPlaylistsAsync(int userId, CancellationToken ct = default)
    {
        var playlists = await _playlists.GetByUserAsync(userId, ct);
        return playlists
            .Select(p => new PlaylistResponse(p.Id, p.Name, p.Description, p.IsPublic, p.PlaylistSongs.Count, p.CreatedAt))
            .ToList();
    }

    public async Task<PlaylistDetailsResponse> GetByIdAsync(int userId, int playlistId, CancellationToken ct = default)
    {
        var playlist = await LoadOwnedAsync(userId, playlistId, ct);

        var songs = playlist.PlaylistSongs
            .OrderBy(ps => ps.Position)
            .Select(ps => ps.Song.ToResponse())
            .ToList();

        return new PlaylistDetailsResponse(playlist.Id, playlist.Name, playlist.Description, playlist.IsPublic, songs);
    }

    public async Task AddSongAsync(int userId, int playlistId, AddSongToPlaylistRequest request, CancellationToken ct = default)
    {
        var playlist = await LoadOwnedAsync(userId, playlistId, ct);

        _ = await _songs.GetByIdAsync(request.SongId, ct)
            ?? throw new NotFoundException("Música não encontrada.");

        playlist.AddSong(request.SongId); 
        await _uow.SaveChangesAsync(ct);
    }

    public async Task RemoveSongAsync(int userId, int playlistId, int songId, CancellationToken ct = default)
    {
        var playlist = await LoadOwnedAsync(userId, playlistId, ct);
        playlist.RemoveSong(songId);
        await _uow.SaveChangesAsync(ct);
    }

    private async Task<Playlist> LoadOwnedAsync(int userId, int playlistId, CancellationToken ct)
    {
        var playlist = await _playlists.GetWithSongsAsync(playlistId, ct);
        if (playlist is null || playlist.UserId != userId)
            throw new NotFoundException("Playlist não encontrada.");
        return playlist;
    }
}
