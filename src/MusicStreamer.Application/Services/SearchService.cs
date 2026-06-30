using MusicStreamer.Application.Common.Mapping;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Interfaces;

namespace MusicStreamer.Application.Services;

public class SearchService : ISearchService
{
    private readonly IBandRepository _bands;
    private readonly ISongRepository _songs;

    public SearchService(IBandRepository bands, ISongRepository songs)
    {
        _bands = bands;
        _songs = songs;
    }

    public async Task<SearchResponse> SearchAsync(string term, int take = 20, CancellationToken ct = default)
    {
        term = (term ?? string.Empty).Trim();
        if (term.Length == 0)
            return new SearchResponse(Array.Empty<BandResponse>(), Array.Empty<SongResponse>());

        take = Math.Clamp(take, 1, 50);

        var bands = await _bands.SearchAsync(term, take, ct);
        var songs = await _songs.SearchAsync(term, take, ct);

        return new SearchResponse(
            bands.Select(b => b.ToResponse()).ToList(),
            songs.Select(s => s.ToResponse()).ToList());
    }
}
