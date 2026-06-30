namespace MusicStreamer.Domain.Services;

public sealed record AuthorizationDecision
{
    public bool Approved { get; private init; }
    public string? AuthorizationCode { get; private init; }
    public string? DeclineReason { get; private init; }

    public static AuthorizationDecision Approve(string authorizationCode)
        => new() { Approved = true, AuthorizationCode = authorizationCode };

    public static AuthorizationDecision Decline(string reason)
        => new() { Approved = false, DeclineReason = reason };
}
