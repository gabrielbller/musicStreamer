using System.ComponentModel.DataAnnotations;

namespace MusicStreamer.Application.DTOs;

public record AuthorizeTransactionRequest(
    [Required, StringLength(200)] string Merchant,
    [Range(0.01, 1_000_000)] decimal Amount,
    string? Currency = "BRL",
    int? SubscriptionId = null);

public record TransactionResponse(
    int Id, string Merchant, decimal Amount, string Currency,
    string Status, string? AuthorizationCode, string? DeclineReason, DateTime OccurredAt);

public record NotificationResponse(
    int Id, string RecipientType, string RecipientIdentifier, string Message, bool Delivered);
