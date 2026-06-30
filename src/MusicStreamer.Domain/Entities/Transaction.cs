using MusicStreamer.Domain.Common;
using MusicStreamer.Domain.Enums;

namespace MusicStreamer.Domain.Entities;

public class Transaction : BaseEntity
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public int? SubscriptionId { get; set; }
    public Subscription? Subscription { get; set; }

    public string Merchant { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "BRL";

    public TransactionStatus Status { get; set; } = TransactionStatus.Pending;
    public string? AuthorizationCode { get; set; }
    public string? DeclineReason { get; set; }

    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;

    public void Authorize(string authorizationCode)
    {
        Status = TransactionStatus.Authorized;
        AuthorizationCode = authorizationCode;
        DeclineReason = null;
    }

    public void Decline(string reason)
    {
        Status = TransactionStatus.Declined;
        DeclineReason = reason;
        AuthorizationCode = null;
    }
}
