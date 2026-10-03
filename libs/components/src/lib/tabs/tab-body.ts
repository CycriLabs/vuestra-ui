import { CdkPortalOutlet, TemplatePortal } from '@angular/cdk/portal';
import { Component, Directive, inject, input } from '@angular/core';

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
  template: ` <ng-template eamxTabBodyHost /> `,
})
export class UITabBody {
  readonly content = input.required<TemplatePortal>();
}
