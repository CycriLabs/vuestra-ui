import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class InstitutionsApi extends ApiUrlBuilder {
  static readonly context = 'accounting/institutions';

  constructor() {
    super(InstitutionsApi.context);
  }

  get commands() {
    return {
      base: () => this.command().build(),
      institution: (id: string) => this.command().build(id),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      institution: (id: string) => this.query().build(id),
    };
  }
}
