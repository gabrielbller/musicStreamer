using MusicStreamer.Application.DTOs;

namespace MusicStreamer.Application.Interfaces;

public interface ITransactionService
{
    Task<TransactionResponse> AuthorizeAsync(int userId, AuthorizeTransactionRequest request, CancellationToken ct = default);

    Task<IReadOnlyList<TransactionResponse>> GetMyTransactionsAsync(int userId, CancellationToken ct = default);
}
