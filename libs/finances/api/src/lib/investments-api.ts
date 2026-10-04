export class InvestmentsApi {
  static readonly QUERY_ACCOUNT_TRADES =
    '{api}/business/query/accounting/accounts/{accountId}/investments/trades';
  static readonly QUERY_ACCOUNT_PORTFOLIO =
    '{api}/business/query/accounting/accounts/{accountId}/investments/portfolio';

  static readonly COMMAND_ACCOUNT_TRADES =
    '{api}/business/command/accounting/accounts/{accountId}/trades';
  static readonly COMMAND_DELETE_ACCOUNT_TRADE =
    '{api}/business/command/accounting/accounts/{accountId}/trades/{id}/delete';
}
