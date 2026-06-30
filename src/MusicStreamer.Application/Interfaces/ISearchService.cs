using MusicStreamer.Application.DTOs;

namespace MusicStreamer.Application.Interfaces;

public interface ISearchService
{
    Task<SearchResponse> SearchAsync(string term, int take = 20, CancellationToken ct = default);
}
