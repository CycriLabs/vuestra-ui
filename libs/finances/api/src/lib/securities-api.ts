export class SecuritiesApi {
  static readonly QUERY_SECURITIES =
    '{api}/business/query/accounting/securities';
  static readonly QUERY_SECURITY =
    '{api}/business/query/accounting/securities/{id}';
  static readonly QUERY_SECURITY_PRICES =
    '{api}/business/query/accounting/securities/{id}/prices';
  static readonly QUERY_SECURITY_FUNDAMENTALS =
    '{api}/business/query/accounting/securities/{id}/fundamentals';
  static readonly QUERY_SECURITY_PRICES_SYNC =
    '{api}/business/query/accounting/securities/prices/sync';
  /** Public, so it can be loaded with a plain img src. */
  static readonly PUBLIC_SECURITY_ICON =
    '{api}/public/accounting/securities/{id}/icon';

  static readonly COMMAND_SECURITIES =
    '{api}/business/command/accounting/securities';
  static readonly COMMAND_SECURITY =
    '{api}/business/command/accounting/securities/{id}';
  static readonly COMMAND_SECURITY_PRICES =
    '{api}/business/command/accounting/securities/{id}/prices';
  static readonly COMMAND_SYNC_SECURITY_PRICES =
    '{api}/business/command/accounting/securities/prices/sync';
}
