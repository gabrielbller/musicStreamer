using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MusicStreamer.API.Extensions;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;

namespace MusicStreamer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SubscriptionsController : ControllerBase
{
    private readonly ISubscriptionService _subscriptions;

    public SubscriptionsController(ISubscriptionService subscriptions) => _subscriptions = subscriptions;

    [HttpGet("plans")]
    [AllowAnonymous]
    public async Task<ActionResult<IReadOnlyList<PlanResponse>>> GetPlans(CancellationToken ct)
        => Ok(await _subscriptions.GetPlansAsync(ct));

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<SubscriptionResponse>> Subscribe(SubscribeRequest request, CancellationToken ct)
        => Ok(await _subscriptions.SubscribeAsync(User.GetUserId(), request, ct));

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<SubscriptionResponse>> GetMine(CancellationToken ct)
    {
        var sub = await _subscriptions.GetMySubscriptionAsync(User.GetUserId(), ct);
        return sub is null ? NoContent() : Ok(sub);
    }
}
