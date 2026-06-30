namespace MusicStreamer.Application.DTOs;

public record ImportSongRequest(
    string Title,
    string BandName,
    string? AlbumTitle,
    int? ReleaseYear,
    int DurationSeconds,
    string AudioUrl);
