using System.ComponentModel.DataAnnotations;

namespace MusicStreamer.Application.DTOs;

public record AddFavoriteRequest(
    [Required] string Type,
    [Required] int TargetId);

public record FavoriteResponse(int Id, string Type, int? SongId, int? BandId, string Title, DateTime CreatedAt);
