using MusicStreamer.Domain.Common;

namespace MusicStreamer.Domain.Entities;

public class Song : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public int DurationSeconds { get; set; }
    public int TrackNumber { get; set; }

    public string PreviewUrl { get; set; } = string.Empty;

    public int AlbumId { get; set; }
    public Album Album { get; set; } = null!;

    public ICollection<PlaylistSong> PlaylistSongs { get; set; } = new List<PlaylistSong>();
}
