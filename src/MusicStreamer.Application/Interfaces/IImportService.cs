using MusicStreamer.Application.DTOs;

namespace MusicStreamer.Application.Interfaces;

public interface IImportService
{
    Task<SongResponse> ImportAsync(ImportSongRequest request, CancellationToken ct = default);
}
