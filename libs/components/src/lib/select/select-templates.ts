import { Directive, inject, TemplateRef } from '@angular/core';

export interface SelectLabelContext<T = unknown> {
  $implicit: T;
  item: T;
}

export interface SelectOptionContext<T = unknown> {
  $implicit: T;
  item: T;
  index: number;
  search: string;
}

/**
 * Custom template for rendering a selected item inside the trigger.
 *
 * ```html
 * <ng-template eamxSelectLabel let-item>{{ item.name }}</ng-template>
 * ```
 *
 * The item type cannot be inferred from the template, so it defaults to `any`
 * (same trade-off as `CellDef`).
 */
@Directive({ selector: 'ng-template[eamxSelectLabel]' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class SelectLabelDef<T = any> {
  readonly template = inject<TemplateRef<SelectLabelContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: SelectLabelDef<T>,
    _context: unknown
  ): _context is SelectLabelContext<T> {
    return true;
  }
}

/**
 * Custom template for rendering an option inside the dropdown.
 *
 * ```html
 * <ng-template eamxSelectOption let-item let-search="search">{{ item.name }}</ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[eamxSelectOption]' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export class SelectOptionDef<T = any> {
  readonly template = inject<TemplateRef<SelectOptionContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: SelectOptionDef<T>,
    _context: unknown
  ): _context is SelectOptionContext<T> {
    return true;
  }
}
