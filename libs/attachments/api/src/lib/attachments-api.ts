import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class AttachmentsApi extends ApiUrlBuilder {
  static readonly context = 'attachments';

  constructor() {
    super(AttachmentsApi.context);
  }

  get commands() {
    return {
      base: () => this.command().build(),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      attachment: (id: string) => this.query().build(`${id}/download`),
    };
  }
}
