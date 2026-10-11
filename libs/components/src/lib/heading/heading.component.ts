import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'vx-heading-title',
  template: `
    <h1>
      <ng-content />
    </h1>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'vx-heading-title' },
})
export class HeadingTitleComponent {}

@Directive({
  selector: 'vx-heading-actions, [vx-heading-actions], [vxHeadingActions]',
  host: { class: 'vx-heading-actions' },
})
export class HeadingActionsDirective {}

@Component({
  selector: 'vx-heading',
  template: `
    <div>
      <ng-content />
    </div>
    <ng-content select="vx-heading-actions" />
  `,
  styleUrls: ['./heading.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'vx-heading' },
})
export class HeadingComponent {}
