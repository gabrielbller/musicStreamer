namespace MusicStreamer.Domain.Services;

public sealed record AccountSnapshot
{
    public bool IsActive { get; init; }

    public decimal PerTransactionLimit { get; init; }

    public decimal DailyLimit { get; init; }

    public decimal AuthorizedAmountInWindow { get; init; }

    public DateTime? LastAuthorizedAt { get; init; }

    public string? LastAuthorizedMerchant { get; init; }

    public decimal? LastAuthorizedAmount { get; init; }
}
