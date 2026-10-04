export class ExchangeRatesApi {
  static readonly QUERY_EXCHANGE_RATES =
    '{api}/business/query/accounting/exchange-rates';
  static readonly QUERY_EXCHANGE_RATE =
    '{api}/business/query/accounting/exchange-rates/{id}';

  static readonly COMMAND_EXCHANGE_RATES =
    '{api}/business/command/accounting/exchange-rates';
  static readonly COMMAND_DELETE_EXCHANGE_RATE =
    '{api}/business/command/accounting/exchange-rates/{id}/delete';
}
