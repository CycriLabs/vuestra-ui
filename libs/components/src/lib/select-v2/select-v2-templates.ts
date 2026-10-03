import { Directive, inject, TemplateRef } from '@angular/core';

export interface SelectV2LabelContext<T = unknown> {
  $implicit: T;
  item: T;
}

export interface SelectV2OptionContext<T = unknown> {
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
export class SelectV2LabelDef<T = any> {
  readonly template = inject<TemplateRef<SelectV2LabelContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: SelectV2LabelDef<T>,
    _context: unknown
  ): _context is SelectV2LabelContext<T> {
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
export class SelectV2OptionDef<T = any> {
  readonly template =
    inject<TemplateRef<SelectV2OptionContext<T>>>(TemplateRef);

  static ngTemplateContextGuard<T>(
    _directive: SelectV2OptionDef<T>,
    _context: unknown
  ): _context is SelectV2OptionContext<T> {
    return true;
  }
}
