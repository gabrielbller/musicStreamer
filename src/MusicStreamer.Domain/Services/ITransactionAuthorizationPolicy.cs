namespace MusicStreamer.Domain.Services;

public interface ITransactionAuthorizationPolicy
{
    AuthorizationDecision Evaluate(AccountSnapshot account, AuthorizationRequest request);
}
