using MusicStreamer.Domain.Common;
using MusicStreamer.Domain.Exceptions;

namespace MusicStreamer.Domain.Entities;
public class Playlist : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsPublic { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public ICollection<PlaylistSong> PlaylistSongs { get; set; } = new List<PlaylistSong>();

    public void AddSong(int songId)
    {
        if (PlaylistSongs.Any(ps => ps.SongId == songId))
            throw new DomainException("A música já está nesta playlist.");

        var nextPosition = PlaylistSongs.Count == 0
            ? 1
            : PlaylistSongs.Max(ps => ps.Position) + 1;

        PlaylistSongs.Add(new PlaylistSong
        {
            PlaylistId = Id,
            SongId = songId,
            Position = nextPosition,
            AddedAt = DateTime.UtcNow
        });
    }

    public void RemoveSong(int songId)
    {
        var item = PlaylistSongs.FirstOrDefault(ps => ps.SongId == songId)
            ?? throw new DomainException("A música não pertence a esta playlist.");
        PlaylistSongs.Remove(item);
    }
}
