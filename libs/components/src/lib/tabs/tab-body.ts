import { CdkPortalOutlet, TemplatePortal } from '@angular/cdk/portal';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  inject,
  input,
} from '@angular/core';

@Directive({ selector: '[eamxTabBodyHost]' })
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
  selector: 'eamx-tab-body',
  imports: [UITabBodyHost],
  template: `
    <div #content>
      <ng-template eamxTabBodyHost />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UITabBody {
  readonly content = input.required<TemplatePortal>();
}
