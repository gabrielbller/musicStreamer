namespace MusicStreamer.Application.DTOs;

public record BandResponse(int Id, string Name, string Genre, string Country);

public record SongResponse(
    int Id, string Title, int DurationSeconds, int TrackNumber,
    int AlbumId, string AlbumTitle, int BandId, string BandName, string PreviewUrl);

public record AlbumResponse(int Id, string Title, int ReleaseYear, IReadOnlyList<SongResponse> Songs);

public record BandDetailsResponse(
    int Id, string Name, string Genre, string Country, string Bio,
    IReadOnlyList<AlbumResponse> Albums);

/// <summary>Resultado da busca combinada de bandas e músicas.</summary>
public record SearchResponse(IReadOnlyList<BandResponse> Bands, IReadOnlyList<SongResponse> Songs);
