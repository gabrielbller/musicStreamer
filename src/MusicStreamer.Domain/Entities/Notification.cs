using MusicStreamer.Domain.Common;
using MusicStreamer.Domain.Enums;

namespace MusicStreamer.Domain.Entities;

public class Notification : BaseEntity
{
    public int TransactionId { get; set; }
    public Transaction Transaction { get; set; } = null!;

    public NotificationRecipientType RecipientType { get; set; }
    public string RecipientIdentifier { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public bool Delivered { get; set; }
}
