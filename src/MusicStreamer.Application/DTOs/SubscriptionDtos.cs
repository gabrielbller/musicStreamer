using System.ComponentModel.DataAnnotations;

namespace MusicStreamer.Application.DTOs;

public record PlanResponse(int Id, string Name, string Type, decimal MonthlyPrice, int MaxDevices, string Description);

public record SubscribeRequest([Required] int PlanId);

public record SubscriptionResponse(
    int Id, int PlanId, string PlanName, decimal MonthlyPrice,
    string Status, DateTime StartDate, DateTime? EndDate, bool AutoRenew);
