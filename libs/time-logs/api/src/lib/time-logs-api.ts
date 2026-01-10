import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class TimeLogsApi extends ApiUrlBuilder {
  static readonly context = 'time-logs';

  constructor() {
    super(TimeLogsApi.context);
  }

  get commands() {
    return {
      base: () => this.command(),
      timeLogs: () => this.commands.base().build(),
    };
  }

  get queries() {
    return {
      base: () => this.query(),
      timeLogs: () => this.queries.base().build(),
    };
  }
}
