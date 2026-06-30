using MusicStreamer.Domain.Common;
using MusicStreamer.Domain.Enums;

namespace MusicStreamer.Domain.Entities;

public class Subscription : BaseEntity
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public int PlanId { get; set; }
    public Plan Plan { get; set; } = null!;

    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.PendingPayment;
    public DateTime StartDate { get; set; } = DateTime.UtcNow;
    public DateTime? EndDate { get; set; }
    public bool AutoRenew { get; set; } = true;

    public bool IsActive()
        => Status == SubscriptionStatus.Active
           && (EndDate is null || EndDate > DateTime.UtcNow);

    public void Activate(int durationInDays = 30)
    {
        Status = SubscriptionStatus.Active;
        StartDate = DateTime.UtcNow;
        EndDate = DateTime.UtcNow.AddDays(durationInDays);
    }
}
