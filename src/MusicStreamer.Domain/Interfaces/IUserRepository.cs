using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Domain.Interfaces;

public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByEmailAsync(string email, CancellationToken ct = default);
    Task<bool> EmailExistsAsync(string email, CancellationToken ct = default);
    Task<User?> GetWithSubscriptionAsync(int userId, CancellationToken ct = default);
}
