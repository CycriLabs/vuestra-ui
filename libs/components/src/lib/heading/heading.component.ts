import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-heading-title',
  template: `
    <h1>
      <ng-content />
    </h1>
  `,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-heading-title' },
})
export class HeadingTitleComponent {}

@Directive({
  selector:
    'eamx-heading-actions, [eamx-heading-actions], [eamxHeadingActions]',
  host: { class: 'eamx-heading-actions' },
})
export class HeadingActionsDirective {}

@Component({
  selector: 'eamx-heading',
  template: `
    <div>
      <ng-content />
    </div>
    <ng-content select="eamx-heading-actions" />
  `,
  styleUrls: ['./heading.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-heading' },
})
export class HeadingComponent {}
