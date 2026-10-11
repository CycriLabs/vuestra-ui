import { CdkPortalOutlet, TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
} from '@angular/core';

@Directive({ selector: '[vxTabBodyHost]' })
export class UITabBodyHost extends CdkPortalOutlet {
  private readonly host = inject(UITabBody);

  override ngOnInit(): void {
    super.ngOnInit();

    if (!this.hasAttached()) {
      this.attach(this.host.content());
    }
  }
}

@Component({
  selector: 'vx-tab-body',
  imports: [UITabBodyHost],
  template: ` <ng-template vxTabBodyHost /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UITabBody {
  readonly content = input.required<TemplatePortal>();
}
