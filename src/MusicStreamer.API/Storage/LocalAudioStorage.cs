using MusicStreamer.Application.Common.Interfaces;

namespace MusicStreamer.API.Storage;

/// <summary>
/// Salva o áudio importado em wwwroot/uploads e devolve a URL pública (/uploads/...).
/// Em produção, seria substituído por um storage no Azure Blob Storage.
/// </summary>
public class LocalAudioStorage : IAudioStorage
{
    private readonly IWebHostEnvironment _env;

    public LocalAudioStorage(IWebHostEnvironment env) => _env = env;

    public async Task<string> SaveAsync(Stream content, string originalFileName, CancellationToken ct = default)
    {
        var ext = Path.GetExtension(originalFileName);
        if (string.IsNullOrWhiteSpace(ext)) ext = ".mp3";

        var webRoot = _env.WebRootPath ?? Path.Combine(_env.ContentRootPath, "wwwroot");
        var dir = Path.Combine(webRoot, "uploads");
        Directory.CreateDirectory(dir);

        var fileName = $"{Guid.NewGuid():N}{ext}";
        var fullPath = Path.Combine(dir, fileName);

        await using (var fs = File.Create(fullPath))
            await content.CopyToAsync(fs, ct);

        return $"/uploads/{fileName}";
    }
}
