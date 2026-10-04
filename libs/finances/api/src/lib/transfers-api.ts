export class TransfersApi {
  static readonly QUERY_TRANSFERS = '{api}/business/query/accounting/transfers';
  static readonly QUERY_TRANSFER =
    '{api}/business/query/accounting/transfers/{id}';

  static readonly COMMAND_TRANSFERS =
    '{api}/business/command/accounting/transfers';
  static readonly COMMAND_LINK_TRANSFER =
    '{api}/business/command/accounting/transfers/link';
  static readonly COMMAND_MATCH_TRANSFERS =
    '{api}/business/command/accounting/transfers/match';
  static readonly COMMAND_CONFIRM_TRANSFER =
    '{api}/business/command/accounting/transfers/{id}/confirm';
  static readonly COMMAND_REJECT_TRANSFER =
    '{api}/business/command/accounting/transfers/{id}/reject';
}
