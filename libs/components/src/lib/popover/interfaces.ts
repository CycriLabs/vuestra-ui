import { TemplateRef, Type } from '@angular/core';

export type PopoverContent = TemplateRef<any> | Type<any>;
export type PopoverCloseEventType = 'backdropClick' | 'close';

export interface PopoverCloseEvent<R> {
  type: PopoverCloseEventType;
  result?: R;
}
