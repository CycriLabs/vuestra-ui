import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-heading-title',
  standalone: false,
  template: `<h2 class="mat-h2 my-2">
    <ng-content />
  </h2>`,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-heading-title' },
})
export class HeadingTitleComponent {}

@Directive({
  selector: 'eamx-heading-actions',
  standalone: false,
  host: { class: 'eamx-heading-actions' },
})
export class HeadingActionsDirective {}

@Component({
  selector: 'eamx-heading',
  standalone: false,
  template: `<div>
      <ng-content />
    </div>
    <ng-content select="eamx-heading-actions" />`,
  styleUrls: ['./heading.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-heading' },
})
export class HeadingComponent {}
