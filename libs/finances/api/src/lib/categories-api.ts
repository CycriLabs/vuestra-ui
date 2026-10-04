export class CategoriesApi {
  static readonly QUERY_CATEGORIES =
    '{api}/business/query/accounting/categories';
  static readonly QUERY_CATEGORY =
    '{api}/business/query/accounting/categories/{id}';

  static readonly COMMAND_DEFAULT_CATEGORIES =
    '{api}/business/command/accounting/categories/defaults';
  static readonly COMMAND_CATEGORIES =
    '{api}/business/command/accounting/categories';
  static readonly COMMAND_CATEGORY =
    '{api}/business/command/accounting/categories/{id}';
  static readonly COMMAND_MOVE_CATEGORY =
    '{api}/business/command/accounting/categories/{id}/move';
  static readonly COMMAND_DELETE_CATEGORY =
    '{api}/business/command/accounting/categories/delete';
}
