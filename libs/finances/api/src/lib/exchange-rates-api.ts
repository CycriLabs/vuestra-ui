export class ExchangeRatesApi {
  static readonly QUERY_EXCHANGE_RATES =
    '{api}/business/query/accounting/exchange-rates';
  static readonly QUERY_EXCHANGE_RATE =
    '{api}/business/query/accounting/exchange-rates/{id}';
  static readonly QUERY_EXCHANGE_RATES_SYNC =
    '{api}/business/query/accounting/exchange-rates/sync';

  static readonly COMMAND_EXCHANGE_RATES =
    '{api}/business/command/accounting/exchange-rates';
  static readonly COMMAND_DELETE_EXCHANGE_RATE =
    '{api}/business/command/accounting/exchange-rates/{id}/delete';
  static readonly COMMAND_SYNC_EXCHANGE_RATES =
    '{api}/business/command/accounting/exchange-rates/sync';
}
