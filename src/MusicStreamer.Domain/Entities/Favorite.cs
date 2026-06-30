using MusicStreamer.Domain.Common;
using MusicStreamer.Domain.Enums;

namespace MusicStreamer.Domain.Entities;

public class Favorite : BaseEntity
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public FavoriteType Type { get; set; }

    public int? SongId { get; set; }
    public Song? Song { get; set; }

    public int? BandId { get; set; }
    public Band? Band { get; set; }
}
