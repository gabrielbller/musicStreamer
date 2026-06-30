using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MusicStreamer.API.Extensions;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;

namespace MusicStreamer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FavoritesController : ControllerBase
{
    private readonly IFavoriteService _favorites;

    public FavoritesController(IFavoriteService favorites) => _favorites = favorites;

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<FavoriteResponse>>> GetMine(CancellationToken ct)
        => Ok(await _favorites.GetMyFavoritesAsync(User.GetUserId(), ct));

    [HttpPost]
    public async Task<ActionResult<FavoriteResponse>> Add(AddFavoriteRequest request, CancellationToken ct)
        => Ok(await _favorites.AddAsync(User.GetUserId(), request, ct));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Remove(int id, CancellationToken ct)
    {
        await _favorites.RemoveAsync(User.GetUserId(), id, ct);
        return NoContent();
    }
}
