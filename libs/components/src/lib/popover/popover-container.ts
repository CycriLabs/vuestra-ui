import {
  BasePortalOutlet,
  CdkPortalOutlet,
  ComponentPortal,
  TemplatePortal,
} from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  ComponentRef,
  EmbeddedViewRef,
  viewChild,
} from '@angular/core';
import { PopoverRef } from './popover-ref';

@Component({
  selector: 'eamx-popover-container',
  imports: [CdkPortalOutlet],
  template: ` <ng-template cdkPortalOutlet /> `,
  styles: [
    `
      :host {
        display: block;
        padding: 24px;
        border-radius: 4px;
        background-color: var(--mat-sys-surface);
        color: var(--mat-sys-on-surface);
        box-shadow: var(--mat-sys-level1);
        box-sizing: border-box;
        overflow: auto;
        outline: 0;

        width: 100%;
        height: 100%;

        min-height: inherit;
        max-height: inherit;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'eamx-popover-container',
    '(mouseover)': 'handleMouseOver()',
    '(mouseleave)': 'handleMouseLeave()',
  },
})
export class PopoverContainer extends BasePortalOutlet {
  readonly portalOutlet = viewChild.required(CdkPortalOutlet);

  private popoverRef: PopoverRef<unknown, unknown> | undefined;

  attachComponentPortal<T>(portal: ComponentPortal<T>): ComponentRef<T> {
    this.popoverRef = portal.injector?.get(PopoverRef);
    return this.portalOutlet().attachComponentPortal(portal);
  }

  attachTemplatePortal<C>(portal: TemplatePortal<C>): EmbeddedViewRef<C> {
    this.popoverRef = portal.injector?.get(PopoverRef);
    return this.portalOutlet().attachTemplatePortal(portal);
  }

  /**
   * Disables close of popover when leaving trigger element and mouse over the popover.
   */
  handleMouseOver() {
    if (this.popoverRef?.config.triggerMode === 'hover') {
      this.popoverRef.disableClose = true;
    }
  }

  /**
   * Enables close of popover when mouse leaving popover element.
   */
  handleMouseLeave() {
    if (this.popoverRef?.config.triggerMode === 'hover') {
      const ref = this.popoverRef;
      setTimeout(() => {
        ref.disableClose = false;
        ref.close();
      }, this.popoverRef?.config.hideDelay || 100);
    }
  }
}
