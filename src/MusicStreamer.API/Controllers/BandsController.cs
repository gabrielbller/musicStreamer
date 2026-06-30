using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;

namespace MusicStreamer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[AllowAnonymous]
public class BandsController : ControllerBase
{
    private readonly ICatalogService _catalog;

    public BandsController(ICatalogService catalog) => _catalog = catalog;

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<BandResponse>>> GetAll(CancellationToken ct)
        => Ok(await _catalog.GetBandsAsync(ct));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BandDetailsResponse>> GetById(int id, CancellationToken ct)
        => Ok(await _catalog.GetBandDetailsAsync(id, ct));
}
