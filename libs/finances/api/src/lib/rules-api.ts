export class RulesApi {
  static readonly QUERY_RULES = '{api}/business/query/accounting/rules';
  static readonly QUERY_RULE = '{api}/business/query/accounting/rules/{id}';

  static readonly COMMAND_RULES = '{api}/business/command/accounting/rules';
  static readonly COMMAND_RULE = '{api}/business/command/accounting/rules/{id}';
  static readonly COMMAND_DELETE_RULE =
    '{api}/business/command/accounting/rules/{id}/delete';
  static readonly COMMAND_APPLY_RULE =
    '{api}/business/command/accounting/rules/{id}/apply';
}
