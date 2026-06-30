using MusicStreamer.Application.Common.Mapping;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Exceptions;
using MusicStreamer.Domain.Interfaces;

namespace MusicStreamer.Application.Services;

public class CatalogService : ICatalogService
{
    private readonly IBandRepository _bands;

    public CatalogService(IBandRepository bands) => _bands = bands;

    public async Task<IReadOnlyList<BandResponse>> GetBandsAsync(CancellationToken ct = default)
    {
        var bands = await _bands.GetAllAsync(ct);
        return bands.OrderBy(b => b.Name).Select(b => b.ToResponse()).ToList();
    }

    public async Task<BandDetailsResponse> GetBandDetailsAsync(int bandId, CancellationToken ct = default)
    {
        var band = await _bands.GetWithAlbumsAsync(bandId, ct)
            ?? throw new NotFoundException("Banda não encontrada.");

        var albums = band.Albums
            .OrderBy(a => a.ReleaseYear)
            .Select(a => a.ToResponse())
            .ToList();

        return new BandDetailsResponse(band.Id, band.Name, band.Genre, band.Country, band.Bio, albums);
    }
}
