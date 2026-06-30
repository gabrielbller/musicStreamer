using System.ComponentModel.DataAnnotations;

namespace MusicStreamer.Application.DTOs;

public record RegisterRequest(
    [Required, StringLength(150)] string Name,
    [Required, EmailAddress, StringLength(256)] string Email,
    [Required, MinLength(6), StringLength(100)] string Password);

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public record AuthResponse(int UserId, string Name, string Email, string Token, DateTime ExpiresAt);
