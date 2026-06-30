using Microsoft.EntityFrameworkCore;
using MusicStreamer.Application.Common.Interfaces;
using MusicStreamer.Domain.Entities;
using MusicStreamer.Domain.Enums;

namespace MusicStreamer.Infrastructure.Data;

/// <summary>
/// Popula o banco com dados iniciais (planos, bandas, álbuns, músicas e um usuário demo).
/// Executado no startup após aplicar as migrações.
/// </summary>
public static class DatabaseSeeder
{
    /// <summary>
    /// Clipes instrumentais (livres de direitos) servidos pela própria API em /audio.
    /// Caminho relativo: o frontend resolve com a origem da API. Em produção, este
    /// campo apontaria para os arquivos no Azure Blob Storage.
    /// </summary>
    private static readonly string[] PreviewUrls =
    {
        "/audio/track-1.mp3",
        "/audio/track-2.mp3",
        "/audio/track-3.mp3",
        "/audio/track-4.mp3",
        "/audio/track-5.mp3",
        "/audio/track-6.mp3",
        "/audio/track-7.mp3",
        "/audio/track-8.mp3"
    };

    public static async Task SeedAsync(MusicStreamerDbContext db, IPasswordHasher hasher, CancellationToken ct = default)
    {
        if (!await db.Plans.AnyAsync(ct))
        {
            db.Plans.AddRange(
                new Plan { Name = "Free", Type = PlanType.Free, MonthlyPrice = 0m, MaxDevices = 1, Description = "Com anúncios." },
                new Plan { Name = "Individual", Type = PlanType.Individual, MonthlyPrice = 19.90m, MaxDevices = 1, Description = "1 conta, sem anúncios." },
                new Plan { Name = "Família", Type = PlanType.Family, MonthlyPrice = 34.90m, MaxDevices = 6, Description = "Até 6 contas." },
                new Plan { Name = "Premium", Type = PlanType.Premium, MonthlyPrice = 27.90m, MaxDevices = 1, Description = "Áudio de alta fidelidade." });
            await db.SaveChangesAsync(ct);
        }

        if (!await db.Bands.AnyAsync(ct))
        {
            var queen = new Band
            {
                Name = "Queen", Genre = "Rock", Country = "Reino Unido",
                Bio = "Banda britânica de rock formada em Londres em 1970.",
                Albums = new List<Album>
                {
                    new()
                    {
                        Title = "A Night at the Opera", ReleaseYear = 1975,
                        Songs = new List<Song>
                        {
                            new() { Title = "Bohemian Rhapsody", DurationSeconds = 354, TrackNumber = 11 },
                            new() { Title = "Love of My Life", DurationSeconds = 219, TrackNumber = 9 }
                        }
                    }
                }
            };

            var legiao = new Band
            {
                Name = "Legião Urbana", Genre = "Rock", Country = "Brasil",
                Bio = "Banda brasileira de rock formada em Brasília em 1982.",
                Albums = new List<Album>
                {
                    new()
                    {
                        Title = "As Quatro Estações", ReleaseYear = 1989,
                        Songs = new List<Song>
                        {
                            new() { Title = "Pais e Filhos", DurationSeconds = 302, TrackNumber = 7 },
                            new() { Title = "Há Tempos", DurationSeconds = 233, TrackNumber = 3 }
                        }
                    }
                }
            };

            var milesDavis = new Band
            {
                Name = "Miles Davis", Genre = "Jazz", Country = "Estados Unidos",
                Bio = "Trompetista e compositor norte-americano, ícone do jazz.",
                Albums = new List<Album>
                {
                    new()
                    {
                        Title = "Kind of Blue", ReleaseYear = 1959,
                        Songs = new List<Song>
                        {
                            new() { Title = "So What", DurationSeconds = 545, TrackNumber = 1 },
                            new() { Title = "Blue in Green", DurationSeconds = 327, TrackNumber = 3 }
                        }
                    }
                }
            };

            db.Bands.AddRange(queen, legiao, milesDavis);
            await db.SaveChangesAsync(ct);
        }

        // Importa a biblioteca de músicas reais (arquivos copiados para wwwroot/library).
        await SeedLibraryAsync(db, ct);

        // Atribui um clipe de áudio às músicas de demonstração que ainda não têm áudio.
        // (Idempotente; não toca nas músicas reais importadas, que já têm URL.)
        var songsWithoutPreview = await db.Songs
            .Where(s => s.PreviewUrl == null || s.PreviewUrl == "")
            .OrderBy(s => s.Id)
            .ToListAsync(ct);
        if (songsWithoutPreview.Count > 0)
        {
            for (var i = 0; i < songsWithoutPreview.Count; i++)
                songsWithoutPreview[i].PreviewUrl = PreviewUrls[i % PreviewUrls.Length];
            await db.SaveChangesAsync(ct);
        }

        if (!await db.Users.AnyAsync(ct))
        {
            var individual = await db.Plans.FirstAsync(p => p.Type == PlanType.Individual, ct);
            var demo = new User
            {
                Name = "Usuário Demo",
                Email = "demo@musicstreamer.com",
                PasswordHash = hasher.Hash("Demo@123"),
                Subscription = new Subscription
                {
                    PlanId = individual.Id,
                    Status = SubscriptionStatus.Active,
                    StartDate = DateTime.UtcNow,
                    EndDate = DateTime.UtcNow.AddDays(30),
                    AutoRenew = true
                }
            };
            db.Users.Add(demo);
            await db.SaveChangesAsync(ct);
        }
    }

    /// <summary>Música real importada para a biblioteca (arquivo em wwwroot/library).</summary>
    private sealed record LibraryTrack(string Title, string Artist, string Album, int DurationSeconds, string Url, string Genre, string Country);

    private static readonly LibraryTrack[] Library =
    {
        new("The Nights", "Avicii", "Singles", 191, "/library/avicii-the-nights.mp3", "EDM", "Suécia"),
        new("Waiting For Love", "Avicii", "Singles", 230, "/library/avicii-waiting-for-love.mp3", "EDM", "Suécia"),
        new("Wake Me Up", "Avicii", "Singles", 273, "/library/avicii-wake-me-up.mp3", "EDM", "Suécia"),
        new("Another One Bites the Dust", "Queen", "Singles", 223, "/library/queen-another-one-bites-the-dust.mp3", "Rock", "Reino Unido"),
        new("Don't Stop Me Now", "Queen", "Singles", 212, "/library/queen-don-t-stop-me-now.mp3", "Rock", "Reino Unido"),
        new("Bohemian Rhapsody", "Queen", "Singles", 360, "/library/queen-bohemian-rhapsody.mp3", "Rock", "Reino Unido"),
    };

    /// <summary>
    /// Registra as músicas reais da biblioteca, criando banda/álbum quando necessário.
    /// Idempotente: não duplica músicas já presentes no mesmo álbum.
    /// </summary>
    private static async Task SeedLibraryAsync(MusicStreamerDbContext db, CancellationToken ct)
    {
        // 1) Cura bandas duplicadas já existentes (mescla na primeira de cada nome).
        await MergeDuplicateBandsAsync(db, ct);

        // 2) Importa a biblioteca usando um cache local — evita recriar a mesma banda
        //    para faixas do mesmo artista dentro deste mesmo lote.
        var cache = new Dictionary<string, Band>(StringComparer.OrdinalIgnoreCase);

        foreach (var track in Library)
        {
            if (!cache.TryGetValue(track.Artist, out var band))
            {
                band = await db.Bands
                    .Include(b => b.Albums).ThenInclude(a => a.Songs)
                    .FirstOrDefaultAsync(b => b.Name == track.Artist, ct);

                if (band is null)
                {
                    band = new Band { Name = track.Artist, Genre = track.Genre, Country = track.Country, Bio = $"Artista {track.Artist}." };
                    db.Bands.Add(band);
                }
                cache[track.Artist] = band;
            }

            var album = band.Albums.FirstOrDefault(a => a.Title == track.Album);
            if (album is null)
            {
                album = new Album { Title = track.Album, ReleaseYear = DateTime.UtcNow.Year };
                band.Albums.Add(album);
            }

            if (!album.Songs.Any(s => s.Title == track.Title))
            {
                album.Songs.Add(new Song
                {
                    Title = track.Title,
                    DurationSeconds = track.DurationSeconds,
                    TrackNumber = album.Songs.Count + 1,
                    PreviewUrl = track.Url
                });
            }
        }

        await db.SaveChangesAsync(ct);
    }

    /// <summary>
    /// Mescla bandas com o mesmo nome em uma só (corrige duplicatas criadas anteriormente).
    /// Move álbuns/músicas para a banda primária e remove as duplicadas.
    /// </summary>
    private static async Task MergeDuplicateBandsAsync(MusicStreamerDbContext db, CancellationToken ct)
    {
        var bands = await db.Bands
            .Include(b => b.Albums).ThenInclude(a => a.Songs)
            .ToListAsync(ct);

        var changed = false;
        foreach (var group in bands.GroupBy(b => b.Name).Where(g => g.Count() > 1))
        {
            var primary = group.First();
            foreach (var dup in group.Skip(1))
            {
                foreach (var album in dup.Albums.ToList())
                {
                    dup.Albums.Remove(album);
                    var target = primary.Albums.FirstOrDefault(a => a.Title == album.Title);
                    if (target is null)
                    {
                        primary.Albums.Add(album); // EF atualiza Album.BandId
                    }
                    else
                    {
                        foreach (var song in album.Songs.ToList())
                        {
                            album.Songs.Remove(song);
                            if (target.Songs.Any(s => s.Title == song.Title))
                                db.Songs.Remove(song);
                            else
                                target.Songs.Add(song); // EF atualiza Song.AlbumId
                        }
                        db.Albums.Remove(album);
                    }
                }
                db.Bands.Remove(dup); // dup já sem álbuns
                changed = true;
            }
        }

        if (changed) await db.SaveChangesAsync(ct);
    }
}
