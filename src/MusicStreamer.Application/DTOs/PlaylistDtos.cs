using System.ComponentModel.DataAnnotations;

namespace MusicStreamer.Application.DTOs;

public record CreatePlaylistRequest(
    [Required, StringLength(150)] string Name,
    string? Description = null,
    bool IsPublic = false);

public record AddSongToPlaylistRequest([Required] int SongId);

public record UpdatePlaylistRequest(
    [Required, StringLength(150)] string Name,
    string? Description = null,
    bool IsPublic = false);

public record PlaylistResponse(int Id, string Name, string Description, bool IsPublic, int SongCount, DateTime CreatedAt);

public record PlaylistDetailsResponse(
    int Id, string Name, string Description, bool IsPublic, IReadOnlyList<SongResponse> Songs);
