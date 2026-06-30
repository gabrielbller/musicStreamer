using MusicStreamer.Domain.Entities;

namespace MusicStreamer.Application.Common.Interfaces;

public interface IJwtTokenGenerator
{
    (string Token, DateTime ExpiresAt) Generate(User user);
}
