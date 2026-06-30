namespace MusicStreamer.Application.Common.Settings;

public class TransactionLimits
{
    public const string SectionName = "TransactionLimits";

    public decimal PerTransactionLimit { get; set; } = 5_000m;

    public decimal DailyLimit { get; set; } = 10_000m;

    public int VelocityWindowHours { get; set; } = 24;
}
