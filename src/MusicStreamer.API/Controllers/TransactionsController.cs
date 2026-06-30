using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MusicStreamer.API.Extensions;
using MusicStreamer.Application.DTOs;
using MusicStreamer.Application.Interfaces;

namespace MusicStreamer.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransactionsController : ControllerBase
{
    private readonly ITransactionService _transactions;

    public TransactionsController(ITransactionService transactions) => _transactions = transactions;

    [HttpPost("authorize")]
    public async Task<ActionResult<TransactionResponse>> Authorize(AuthorizeTransactionRequest request, CancellationToken ct)
        => Ok(await _transactions.AuthorizeAsync(User.GetUserId(), request, ct));

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<TransactionResponse>>> GetMine(CancellationToken ct)
        => Ok(await _transactions.GetMyTransactionsAsync(User.GetUserId(), ct));
}
