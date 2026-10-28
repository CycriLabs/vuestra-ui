import {
  BasePortalOutlet,
  CdkPortalOutlet,
  ComponentPortal,
  TemplatePortal,
} from '@angular/cdk/portal';
import {
  Component,
  ComponentRef,
  EmbeddedViewRef,
  viewChild,
} from '@angular/core';
import { PopoverRef } from './popover-ref';

@Component({
  selector: 'vx-popover-container',
  imports: [CdkPortalOutlet],
  template: ` <ng-template cdkPortalOutlet /> `,
  host: {
    class:
      'vx-popover vx-popover-container block p-(--popover-padding) rounded-(--popover-radius) shadow-(--popover-shadow) w-full h-full bg-popover text-popover-foreground',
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
