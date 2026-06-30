namespace MusicStreamer.Application.Common.Interfaces;

/// <summary>
/// Armazena o arquivo de áudio importado e devolve a URL pública para tocá-lo.
/// Implementado na camada de apresentação (disco local em dev; Azure Blob em produção).
/// </summary>
public interface IAudioStorage
{
    Task<string> SaveAsync(Stream content, string originalFileName, CancellationToken ct = default);
}
