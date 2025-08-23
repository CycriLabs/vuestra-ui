import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class DocumentsApi extends ApiUrlBuilder {
  static readonly context = 'documents';

  constructor() {
    super(DocumentsApi.context);
  }

  get commands() {
    return {
      base: () => this.command().build(),
      uploadDocument: () => this.command().build(`upload`),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
    };
  }
}
