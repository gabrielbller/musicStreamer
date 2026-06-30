namespace MusicStreamer.Domain.Services;

public sealed class TransactionAuthorizationPolicy : ITransactionAuthorizationPolicy
{
    public static readonly TimeSpan DuplicateWindow = TimeSpan.FromSeconds(60);

    public AuthorizationDecision Evaluate(AccountSnapshot account, AuthorizationRequest request)
    {
        if (!account.IsActive)
            return AuthorizationDecision.Decline("Conta inativa ou bloqueada.");

        if (request.Amount <= 0)
            return AuthorizationDecision.Decline("Valor da transação deve ser positivo.");

        if (request.Amount > account.PerTransactionLimit)
            return AuthorizationDecision.Decline(
                $"Valor excede o limite por transação ({account.PerTransactionLimit:0.00}).");

        if (IsDuplicate(account, request))
            return AuthorizationDecision.Decline("Transação duplicada para o mesmo comerciante.");

        if (account.AuthorizedAmountInWindow + request.Amount > account.DailyLimit)
            return AuthorizationDecision.Decline(
                $"Limite de gasto no período excedido ({account.DailyLimit:0.00}).");

        return AuthorizationDecision.Approve(GenerateAuthorizationCode(request));
    }

    private static bool IsDuplicate(AccountSnapshot account, AuthorizationRequest request)
    {
        if (account.LastAuthorizedAt is null) return false;

        var withinWindow = request.RequestedAt - account.LastAuthorizedAt.Value <= DuplicateWindow;
        var sameMerchant = string.Equals(
            account.LastAuthorizedMerchant, request.Merchant, StringComparison.OrdinalIgnoreCase);
        var sameAmount = account.LastAuthorizedAmount == request.Amount;

        return withinWindow && sameMerchant && sameAmount;
    }

    private static string GenerateAuthorizationCode(AuthorizationRequest request)
        => $"AUTH-{request.RequestedAt:yyyyMMddHHmmss}-{Guid.NewGuid().ToString("N")[..6].ToUpperInvariant()}";
}
