using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MusicStreamer.API.Extensions;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;

namespace MusicStreamer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PlaylistsController : ControllerBase
{
    private readonly IPlaylistService _playlists;

    public PlaylistsController(IPlaylistService playlists) => _playlists = playlists;

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<PlaylistResponse>>> GetMine(CancellationToken ct)
        => Ok(await _playlists.GetMyPlaylistsAsync(User.GetUserId(), ct));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PlaylistDetailsResponse>> GetById(int id, CancellationToken ct)
        => Ok(await _playlists.GetByIdAsync(User.GetUserId(), id, ct));

    [HttpPost]
    public async Task<ActionResult<PlaylistResponse>> Create(CreatePlaylistRequest request, CancellationToken ct)
    {
        var playlist = await _playlists.CreateAsync(User.GetUserId(), request, ct);
        return CreatedAtAction(nameof(GetById), new { id = playlist.Id }, playlist);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<PlaylistResponse>> Update(int id, UpdatePlaylistRequest request, CancellationToken ct)
        => Ok(await _playlists.UpdateAsync(User.GetUserId(), id, request, ct));

    [HttpPost("{id:int}/songs")]
    public async Task<IActionResult> AddSong(int id, AddSongToPlaylistRequest request, CancellationToken ct)
    {
        await _playlists.AddSongAsync(User.GetUserId(), id, request, ct);
        return NoContent();
    }

    [HttpDelete("{id:int}/songs/{songId:int}")]
    public async Task<IActionResult> RemoveSong(int id, int songId, CancellationToken ct)
    {
        await _playlists.RemoveSongAsync(User.GetUserId(), id, songId, ct);
        return NoContent();
    }
}
