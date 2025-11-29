import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class DashboardsApi extends ApiUrlBuilder {
  static readonly context = 'user-dashboards';

  constructor() {
    super(DashboardsApi.context);
  }

  get commands() {
    return {
      base: () => this.command(),
      dashboards: () => this.commands.base().build(),
      dashboard: (id: string) => this.commands.base().build(id),
      dashboardWidgets: (dashboardId: string) =>
        this.commands.base().path(dashboardId).path('widgets').build(),
      widgets: (dashboardId: string) =>
        this.commands.base().path(dashboardId).path('widgets').build(),
      widget: (dashboardId: string, widgetId: string) =>
        this.commands.base().path(dashboardId).path('widgets').build(widgetId),
    };
  }

  get queries() {
    return {
      base: () => this.query(),
      dashboards: () => this.queries.base().build(),
      dashboard: (id: string) => this.queries.base().build(id),
    };
  }
}
