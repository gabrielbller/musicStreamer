using MusicStreamer.Application.DTOs;

namespace MusicStreamer.Application.Interfaces;

public interface ISubscriptionService
{
    Task<IReadOnlyList<PlanResponse>> GetPlansAsync(CancellationToken ct = default);
    Task<SubscriptionResponse> SubscribeAsync(int userId, SubscribeRequest request, CancellationToken ct = default);
    Task<SubscriptionResponse?> GetMySubscriptionAsync(int userId, CancellationToken ct = default);
}
