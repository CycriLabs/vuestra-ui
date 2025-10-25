import { CdkPortal, DomPortalOutlet, PortalOutlet } from '@angular/cdk/portal';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
  input,
  OnDestroy,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'eamx-heading-actions-portal',
  imports: [CdkPortal],
  template: `
    <ng-template cdkPortal>
      <ng-content />
    </ng-template>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
// TODO: rename to HeadingPortal
export class HeadingActionsPortalComponent implements AfterViewInit, OnDestroy {
  readonly id = input.required<string>();

  private readonly document = inject(DOCUMENT);
  private readonly portal = viewChild.required<CdkPortal>(CdkPortal);

  private portalHost: PortalOutlet | undefined;

  ngAfterViewInit(): void {
    const portalHostElement = this.document.querySelector(`#${this.id()}`);
    if (portalHostElement) {
      this.portalHost = new DomPortalOutlet(portalHostElement);
      this.portalHost.attach(this.portal());
    }
  }

  ngOnDestroy(): void {
    if (this.portalHost) {
      this.portalHost.detach();
    }
  }
}
