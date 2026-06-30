using Microsoft.Extensions.DependencyInjection;
using MusicStreamer.Application.Interfaces;
using MusicStreamer.Application.Services;

namespace MusicStreamer.Application;

/// <summary>
/// Registro de injeção de dependência da camada de serviços (Application).
/// </summary>
public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<ISubscriptionService, SubscriptionService>();
        services.AddScoped<ITransactionService, TransactionService>();
        services.AddScoped<INotificationService, NotificationService>();
        services.AddScoped<ISearchService, SearchService>();
        services.AddScoped<ICatalogService, CatalogService>();
        services.AddScoped<IFavoriteService, FavoriteService>();
        services.AddScoped<IPlaylistService, PlaylistService>();
        services.AddScoped<IImportService, ImportService>();

        return services;
    }
}
