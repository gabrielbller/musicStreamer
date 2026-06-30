using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MusicStreamer.Application.Common.Interfaces;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Domain.Exceptions;

namespace MusicStreamer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SongsController : ControllerBase
{
    private static readonly string[] AllowedExtensions = { ".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac" };
    private const long MaxBytes = 50L * 1024 * 1024; // 50 MB

    private readonly IImportService _import;
    private readonly IAudioStorage _storage;

    public SongsController(IImportService import, IAudioStorage storage)
    {
        _import = import;
        _storage = storage;
    }

    [HttpPost("import")]
    [RequestSizeLimit(MaxBytes)]
    [ProducesResponseType(typeof(SongResponse), StatusCodes.Status200OK)]
    public async Task<ActionResult<SongResponse>> Import(
        [FromForm] string title,
        [FromForm] string bandName,
        [FromForm] string? albumTitle,
        [FromForm] int? releaseYear,
        [FromForm] int durationSeconds,
        IFormFile file,
        CancellationToken ct)
    {
        if (file is null || file.Length == 0)
            throw new DomainException("Selecione um arquivo de áudio.");
        if (file.Length > MaxBytes)
            throw new DomainException("Arquivo muito grande (máx. 50 MB).");

        var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            throw new DomainException("Formato não suportado. Use mp3, wav, ogg, m4a, aac ou flac.");

        await using var stream = file.OpenReadStream();
        var audioUrl = await _storage.SaveAsync(stream, file.FileName, ct);

        var request = new ImportSongRequest(title, bandName, albumTitle, releaseYear, durationSeconds, audioUrl);
        var song = await _import.ImportAsync(request, ct);
        return Ok(song);
    }
}
