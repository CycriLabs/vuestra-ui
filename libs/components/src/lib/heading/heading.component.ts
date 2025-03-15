import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-heading-title',
  template: `<h2 class="mat-h2 my-2">
    <ng-content></ng-content>
  </h2>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-heading-title' },
  encapsulation: ViewEncapsulation.None,
  standalone: false,
})
export class HeadingTitleComponent {}

@Directive({
  selector: 'eamx-heading-actions',
  host: { class: 'eamx-heading-actions' },
  standalone: false,
})
export class HeadingActionsDirective {}

@Component({
  selector: 'eamx-heading',
  template: `<div>
      <ng-content></ng-content>
    </div>
    <ng-content select="eamx-heading-actions" />`,
  styleUrls: ['./heading.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-heading' },
  encapsulation: ViewEncapsulation.None,
  standalone: false,
})
export class HeadingComponent {}
