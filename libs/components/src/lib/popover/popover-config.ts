import { ConnectionPositionPair } from '@angular/cdk/overlay';
import { Injector, ViewContainerRef } from '@angular/core';

export class PopoverConfig<D = any> {
  viewContainerRef?: ViewContainerRef;
  /**
   * Injector used for the instantiation of the component to be attached. If provided,
   * takes precedence over the injector indirectly provided by `ViewContainerRef`.
   */
  injector?: Injector;
  hasBackdrop?: boolean = true;
  panelClass?: string | string[] = '';
  withPush?: boolean;
  data?: D;
  width?: string = '';
  height?: string = '';
  position?: ConnectionPositionPair[];
  disableClose?: boolean = false;
  triggerMode?: 'click' | 'hover' = 'click';
  hideDelay?: number = 100;
}
