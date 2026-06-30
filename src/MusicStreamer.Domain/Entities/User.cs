using MusicStreamer.Domain.Common;

namespace MusicStreamer.Domain.Entities;

public class User : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;

    public Subscription? Subscription { get; set; }
    public ICollection<Playlist> Playlists { get; set; } = new List<Playlist>();
    public ICollection<Favorite> Favorites { get; set; } = new List<Favorite>();
    public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();

    public bool HasActiveSubscription()
        => Subscription is not null && Subscription.IsActive();
}
