using MusicStreamer.Application.DTOs;

namespace MusicStreamer.Application.Interfaces;

public interface IPlaylistService
{
    Task<PlaylistResponse> CreateAsync(int userId, CreatePlaylistRequest request, CancellationToken ct = default);
    Task<PlaylistResponse> UpdateAsync(int userId, int playlistId, UpdatePlaylistRequest request, CancellationToken ct = default);
    Task<IReadOnlyList<PlaylistResponse>> GetMyPlaylistsAsync(int userId, CancellationToken ct = default);
    Task<PlaylistDetailsResponse> GetByIdAsync(int userId, int playlistId, CancellationToken ct = default);
    Task AddSongAsync(int userId, int playlistId, AddSongToPlaylistRequest request, CancellationToken ct = default);
    Task RemoveSongAsync(int userId, int playlistId, int songId, CancellationToken ct = default);
}
