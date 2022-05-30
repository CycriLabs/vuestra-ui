import { FocusOrigin } from '@angular/cdk/a11y';
import { TemplateRef, Type } from '@angular/core';

export type PopoverContent = TemplateRef<any> | Type<any>;

export interface PopoverCloseEvent<R> {
  type: FocusOrigin;
  result?: R;
}
