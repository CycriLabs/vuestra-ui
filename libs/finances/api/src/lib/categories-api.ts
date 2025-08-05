import { Injectable } from '@angular/core';
import { ApiUrlBuilder } from '@eam-js/core/http';

@Injectable({ providedIn: 'root' })
export class CategoriesApi extends ApiUrlBuilder {
  static readonly context = 'accounting/categories';

  constructor() {
    super(CategoriesApi.context);
  }

  get commands() {
    return {
      base: () => this.command().build(),
      category: (id: string) => this.command().build(id),
      defaultCategories: () => this.command().build('defaults'),
      delete: () => this.command().build('delete'),
    };
  }

  get queries() {
    return {
      base: () => this.query().build(),
      category: (id: string) => this.query().build(id),
    };
  }
}
