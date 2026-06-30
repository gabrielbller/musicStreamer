using MusicStreamer.Domain.Common;

namespace MusicStreamer.Domain.Entities;

public class Band : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Genre { get; set; } = string.Empty;
    public string Country { get; set; } = string.Empty;
    public string Bio { get; set; } = string.Empty;

    public ICollection<Album> Albums { get; set; } = new List<Album>();
}
