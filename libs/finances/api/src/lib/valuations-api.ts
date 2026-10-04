export class ValuationsApi {
  static readonly QUERY_ACCOUNT_VALUATIONS =
    '{api}/business/query/accounting/accounts/{accountId}/valuations';
  static readonly QUERY_ACCOUNT_RECONCILIATION =
    '{api}/business/query/accounting/accounts/{accountId}/valuations/reconciliation';

  static readonly COMMAND_ACCOUNT_VALUATIONS =
    '{api}/business/command/accounting/accounts/{accountId}/valuations';
  static readonly COMMAND_ACCOUNT_VALUATION =
    '{api}/business/command/accounting/accounts/{accountId}/valuations/{id}';
  static readonly COMMAND_DELETE_ACCOUNT_VALUATION =
    '{api}/business/command/accounting/accounts/{accountId}/valuations/{id}/delete';
  static readonly COMMAND_RECONCILE_ACCOUNT =
    '{api}/business/command/accounting/accounts/{accountId}/valuations/reconcile';
}
