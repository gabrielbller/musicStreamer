using MusicStreamer.Domain.Common;
using MusicStreamer.Domain.Enums;

namespace MusicStreamer.Domain.Entities;

public class Plan : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public PlanType Type { get; set; }
    public decimal MonthlyPrice { get; set; }
    public int MaxDevices { get; set; } = 1;
    public string Description { get; set; } = string.Empty;

    public ICollection<Subscription> Subscriptions { get; set; } = new List<Subscription>();
}
