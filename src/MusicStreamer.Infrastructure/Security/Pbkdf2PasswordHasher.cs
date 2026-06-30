using System.Security.Cryptography;
using MusicStreamer.Application.Common.Interfaces;

namespace MusicStreamer.Infrastructure.Security;

/// <summary>
/// Hashing de senha com PBKDF2 (SHA-256, 100k iterações, salt aleatório).
/// Formato armazenado: {iterations}.{saltBase64}.{hashBase64}
/// </summary>
public class Pbkdf2PasswordHasher : IPasswordHasher
{
    private const int SaltSize = 16;
    private const int KeySize = 32;
    private const int Iterations = 100_000;
    private static readonly HashAlgorithmName Algorithm = HashAlgorithmName.SHA256;

    public string Hash(string password)
    {
        var salt = RandomNumberGenerator.GetBytes(SaltSize);
        var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, Algorithm, KeySize);
        return $"{Iterations}.{Convert.ToBase64String(salt)}.{Convert.ToBase64String(hash)}";
    }

    public bool Verify(string password, string hash)
    {
        var parts = hash.Split('.', 3);
        if (parts.Length != 3) return false;

        var iterations = int.Parse(parts[0]);
        var salt = Convert.FromBase64String(parts[1]);
        var storedHash = Convert.FromBase64String(parts[2]);

        var computed = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, Algorithm, storedHash.Length);
        return CryptographicOperations.FixedTimeEquals(computed, storedHash);
    }
}
