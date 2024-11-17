import { FocusOrigin } from '@angular/cdk/a11y';
import { ESCAPE, hasModifierKey } from '@angular/cdk/keycodes';
import { OverlayRef } from '@angular/cdk/overlay';
import { filter, Subject } from 'rxjs';
import { PopoverCloseEvent, PopoverContent } from './interfaces';
import { PopoverConfig } from './popover-config';

export class PopoverRef<T, R = any> {
  componentInstance?: T;
  disableClose: boolean;

  private readonly _afterClosed$ = new Subject<PopoverCloseEvent<R>>();
  afterClosed$ = this._afterClosed$.asObservable();

  constructor(
    private readonly overlayRef: OverlayRef,
    public readonly content: PopoverContent,
    public readonly config: PopoverConfig
  ) {
    this.disableClose = config.disableClose || false;
    overlayRef.detachments().subscribe(() => {
      this.componentInstance = null!;
    });
    overlayRef
      .keydownEvents()
      .pipe(
        filter(
          event =>
            event.keyCode === ESCAPE &&
            !this.disableClose &&
            !hasModifierKey(event)
        )
      )
      .subscribe(event => {
        event.preventDefault();
        this._close('keyboard');
      });
    overlayRef.backdropClick().subscribe(() => this._close('mouse'));
  }

  close(result?: R) {
    this._close('program', result);
  }

  private _close(type: FocusOrigin, result?: R) {
    this.overlayRef.dispose();
    this._afterClosed$.next({
      type,
      result,
    });
    this._afterClosed$.complete();
  }
}
