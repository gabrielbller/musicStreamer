namespace MusicStreamer.Domain.Services;

public sealed record AuthorizationRequest(string Merchant, decimal Amount, DateTime RequestedAt);
