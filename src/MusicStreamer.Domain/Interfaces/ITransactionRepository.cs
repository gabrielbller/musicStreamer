using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Domain.Interfaces;

public interface ITransactionRepository : IRepository<Transaction>
{
    Task<Transaction?> GetLastAuthorizedAsync(int userId, CancellationToken ct = default);

    Task<decimal> GetAuthorizedAmountSinceAsync(int userId, DateTime since, CancellationToken ct = default);

    Task<IReadOnlyList<Transaction>> GetByUserAsync(int userId, CancellationToken ct = default);
}
