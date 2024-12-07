import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';

@Component({
  selector: 'eamx-heading-title',
  templateUrl: 'heading-title.component.html',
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
  templateUrl: './heading.component.html',
  styleUrls: ['./heading.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'eamx-heading' },
  encapsulation: ViewEncapsulation.None,
  standalone: false,
})
export class HeadingComponent {}
