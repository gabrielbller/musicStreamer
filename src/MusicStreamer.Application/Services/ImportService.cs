using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Exceptions;
using MusicStreamer.Domain.Interfaces;

namespace MusicStreamer.Application.Services;

public class ImportService : IImportService
{
    private readonly IBandRepository _bands;
    private readonly IUnitOfWork _uow;

    public ImportService(IBandRepository bands, IUnitOfWork uow)
    {
        _bands = bands;
        _uow = uow;
    }

    public async Task<SongResponse> ImportAsync(ImportSongRequest request, CancellationToken ct = default)
    {
        if (string.IsNullOrWhiteSpace(request.Title))
            throw new DomainException("Informe o título da música.");
        if (string.IsNullOrWhiteSpace(request.BandName))
            throw new DomainException("Informe o nome da banda/artista.");
        if (string.IsNullOrWhiteSpace(request.AudioUrl))
            throw new DomainException("Áudio não fornecido.");

        var bandName = request.BandName.Trim();
        var albumTitle = string.IsNullOrWhiteSpace(request.AlbumTitle) ? "Importados" : request.AlbumTitle!.Trim();

        var existing = (await _bands.FindAsync(b => b.Name == bandName, ct)).FirstOrDefault();
        Band band;
        if (existing is not null)
        {
            band = await _bands.GetWithAlbumsAsync(existing.Id, ct) ?? existing;
        }
        else
        {
            band = new Band { Name = bandName, Genre = "Importado", Country = "—", Bio = "Banda importada pelo usuário." };
            await _bands.AddAsync(band, ct);
        }

        var album = band.Albums.FirstOrDefault(a => a.Title == albumTitle);
        if (album is null)
        {
            album = new Album { Title = albumTitle, ReleaseYear = request.ReleaseYear ?? DateTime.UtcNow.Year };
            band.Albums.Add(album);
        }

        var song = new Song
        {
            Title = request.Title.Trim(),
            DurationSeconds = request.DurationSeconds,
            TrackNumber = album.Songs.Count + 1,
            PreviewUrl = request.AudioUrl
        };
        album.Songs.Add(song);

        await _uow.SaveChangesAsync(ct);

        return new SongResponse(
            song.Id, song.Title, song.DurationSeconds, song.TrackNumber,
            album.Id, album.Title, band.Id, band.Name, song.PreviewUrl);
    }
}
