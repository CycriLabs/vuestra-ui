export class DashboardsApi {
  static readonly QUERY_DASHBOARDS = '{api}/business/query/user-dashboards';
  static readonly QUERY_DASHBOARD = '{api}/business/query/user-dashboards/{id}';

  static readonly COMMAND_DASHBOARDS = '{api}/business/command/user-dashboards';
  static readonly COMMAND_DASHBOARD =
    '{api}/business/command/user-dashboards/{id}';
  static readonly COMMAND_WIDGETS =
    '{api}/business/command/user-dashboards/{dashboardId}/widgets';
  static readonly COMMAND_WIDGET =
    '{api}/business/command/user-dashboards/{dashboardId}/widgets/{widgetId}';
}
