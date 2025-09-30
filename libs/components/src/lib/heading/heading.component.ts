import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-heading-title',
  template: `<h2 class="mat-h2 my-2">
    <ng-content />
  </h2>`,
  host: { class: 'eamx-heading-title' },
  standalone: false,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  template: `<div>
      <ng-content />
    </div>
    <ng-content select="eamx-heading-actions" />`,
  styleUrls: ['./heading.component.scss'],
  standalone: false,
  host: { class: 'eamx-heading' },
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeadingComponent {}
