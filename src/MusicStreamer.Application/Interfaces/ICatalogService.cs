using MusicStreamer.Application.DTOs;

namespace MusicStreamer.Application.Interfaces;

public interface ICatalogService
{
    Task<IReadOnlyList<BandResponse>> GetBandsAsync(CancellationToken ct = default);
    Task<BandDetailsResponse> GetBandDetailsAsync(int bandId, CancellationToken ct = default);
}
