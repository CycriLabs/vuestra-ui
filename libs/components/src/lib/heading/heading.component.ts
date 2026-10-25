import { Component, Directive, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'vx-heading-title',
  template: `
    <h1>
      <ng-content />
    </h1>
  `,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vx-heading-title' },
})
export class HeadingTitleComponent {}

@Directive({
  selector: 'vx-heading-actions, [vx-heading-actions], [vxHeadingActions]',
  host: { class: 'vx-heading-actions' },
})
export class HeadingActionsDirective {}

/** Full-width row below title and actions, e.g. for a tab nav bar. */
@Directive({
  selector: 'vx-heading-menubar, [vx-heading-menubar], [vxHeadingMenubar]',
  host: { class: 'vx-heading-menubar' },
})
export class HeadingMenubarDirective {}

@Component({
  selector: 'vx-heading',
  template: `
    <div>
      <ng-content />
    </div>
    <ng-content select="vx-heading-actions" />
    <ng-content select="vx-heading-menubar" />
  `,
  styleUrls: ['./heading.component.scss'],
  encapsulation: ViewEncapsulation.None,
  host: { class: 'vx-heading' },
})
export class HeadingComponent {}
