import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { ViewContainerRef } from '@angular/core';

export class PopoverConfig<D = any> {
  viewContainerRef?: ViewContainerRef;
  hasBackdrop?: boolean = true;
  panelClass?: string | string[] = '';
  withPush?: boolean;
  data?: D;
  width?: string = '';
  height?: string = '';
  position?: ConnectionPositionPair[];
  disableClose?: boolean = false;
}
