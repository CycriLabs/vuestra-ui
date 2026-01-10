import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class TimeLogsSummaryApi extends ApiUrlBuilder {
  static readonly context = 'time-logs-summary';

  constructor() {
    super(TimeLogsSummaryApi.context);
  }

  get queries() {
    return {
      base: () => this.query(),
      byEntity: () => this.queries.base().path('by-entity').build(),
    };
  }
}
