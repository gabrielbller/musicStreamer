using MusicStreamer.Application.DTOs;
using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Application.Common.Mapping;

public static class CatalogMappings
{
    public static BandResponse ToResponse(this Band band)
        => new(band.Id, band.Name, band.Genre, band.Country);

    public static SongResponse ToResponse(this Song song)
        => new(
            song.Id, song.Title, song.DurationSeconds, song.TrackNumber,
            song.AlbumId,
            song.Album?.Title ?? string.Empty,
            song.Album?.BandId ?? 0,
            song.Album?.Band?.Name ?? string.Empty,
            song.PreviewUrl);

    public static AlbumResponse ToResponse(this Album album)
        => new(
            album.Id, album.Title, album.ReleaseYear,
            album.Songs
                .OrderBy(s => s.TrackNumber)
                .Select(s => new SongResponse(
                    s.Id, s.Title, s.DurationSeconds, s.TrackNumber,
                    album.Id, album.Title, album.BandId, album.Band?.Name ?? string.Empty,
                    s.PreviewUrl))
                .ToList());
}
