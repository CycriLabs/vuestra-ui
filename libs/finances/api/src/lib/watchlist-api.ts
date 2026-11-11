export class WatchlistApi {
  static readonly QUERY_WATCHLIST = '{api}/business/query/accounting/watchlist';

  static readonly COMMAND_WATCHLIST =
    '{api}/business/command/accounting/watchlist';
  static readonly COMMAND_WATCHLIST_ENTRY =
    '{api}/business/command/accounting/watchlist/{securityId}';
  static readonly COMMAND_WATCHLIST_ENTRY_GROUPS =
    '{api}/business/command/accounting/watchlist/{securityId}/groups';
  static readonly COMMAND_WATCHLIST_ENTRY_NOTES =
    '{api}/business/command/accounting/watchlist/{securityId}/notes';
  static readonly COMMAND_WATCHLIST_GROUPS =
    '{api}/business/command/accounting/watchlist/groups';
  static readonly COMMAND_WATCHLIST_GROUP =
    '{api}/business/command/accounting/watchlist/groups/{groupId}';
  static readonly COMMAND_WATCHLIST_GROUPS_ORDER =
    '{api}/business/command/accounting/watchlist/groups/order';
}
