import { CdkPortal, DomPortalOutlet, PortalOutlet } from '@angular/cdk/portal';
import { DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  inject,
  OnDestroy,
  viewChild,
} from '@angular/core';

@Component({
  imports: [CdkPortal],
  selector: 'finances-shell-action-bar',
  template: `
    <ng-template cdkPortal>
      <ng-content></ng-content>
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesShellActionBarComponent
  implements AfterViewInit, OnDestroy
{
  document = inject(DOCUMENT);

  portal = viewChild.required<CdkPortal>(CdkPortal);

  #portalHost: PortalOutlet | undefined;

  ngAfterViewInit(): void {
    const selector = '#finances-shell-actions__portal';
    const portalHostElement = this.document.querySelector(selector);
    if (portalHostElement) {
      this.#portalHost = new DomPortalOutlet(portalHostElement);
      this.#portalHost.attach(this.portal());
    }
  }

  ngOnDestroy(): void {
    this.#portalHost?.detach();
  }
}
