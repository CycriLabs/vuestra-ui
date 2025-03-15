import { CdkPortal, DomPortalOutlet, PortalOutlet } from '@angular/cdk/portal';
import { DOCUMENT } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnDestroy,
  viewChild,
} from '@angular/core';

@Component({
  imports: [CdkPortal],
  selector: 'eamx-heading-actions-portal',
  template: `
    <ng-template cdkPortal>
      <ng-content />
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeadingActionsPortalComponent implements AfterViewInit, OnDestroy {
  id = input.required<string>();

  portal = viewChild.required<CdkPortal>(CdkPortal);

  document = inject(DOCUMENT);

  #portalHost: PortalOutlet | undefined;

  ngAfterViewInit(): void {
    const portalHostElement = this.document.querySelector(`#${this.id()}`);
    if (portalHostElement) {
      this.#portalHost = new DomPortalOutlet(portalHostElement);
      this.#portalHost.attach(this.portal());
    }
  }

  ngOnDestroy(): void {
    this.#portalHost?.detach();
  }
}
