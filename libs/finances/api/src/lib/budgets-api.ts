export class BudgetsApi {
  static readonly QUERY_BUDGET =
    '{api}/business/query/accounting/budgets/{month}';
  static readonly QUERY_BUDGET_SUGGESTIONS =
    '{api}/business/query/accounting/budgets/{month}/suggestions';

  static readonly COMMAND_BUDGET =
    '{api}/business/command/accounting/budgets/{month}';
  static readonly COMMAND_BUDGET_CATEGORY =
    '{api}/business/command/accounting/budgets/{month}/categories/{categoryId}';
}
