import { OverlayRef } from '@angular/cdk/overlay';
import { Subject } from 'rxjs';
import {
  PopoverCloseEvent,
  PopoverCloseEventType,
  PopoverContent,
} from './interfaces';
import { PopoverConfig } from './popover-config';

export class PopoverRef<T, R = any> {
  componentInstance?: T;

  private readonly _afterClosed$ = new Subject<PopoverCloseEvent<R>>();
  afterClosed$ = this._afterClosed$.asObservable();

  constructor(
    private overlayRef: OverlayRef,
    public content: PopoverContent,
    public config: PopoverConfig
  ) {
    overlayRef.detachments().subscribe(() => {
      this.componentInstance = null!;
    });
    overlayRef.backdropClick().subscribe(() => this._close('backdropClick'));
  }

  close(result?: R) {
    this._close('close', result);
  }

  private _close(type: PopoverCloseEventType, result?: R) {
    this.overlayRef.dispose();
    this._afterClosed$.next({
      type,
      result,
    });
    this._afterClosed$.complete();
  }
}
