using MusicStreamer.Domain.Common;

namespace MusicStreamer.Domain.Entities;

public class Album : BaseEntity
{
    public string Title { get; set; } = string.Empty;
    public int ReleaseYear { get; set; }
    public string CoverUrl { get; set; } = string.Empty;

    public int BandId { get; set; }
    public Band Band { get; set; } = null!;

    public ICollection<Song> Songs { get; set; } = new List<Song>();
}
