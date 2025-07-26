import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';

@Directive({
  selector: `demo-title, [demo-title], [demoTitle]`,
  host: { class: 'demo-title' },
})
export class DemoTitle {}

@Directive({
  selector: 'demo-description',
  host: { class: 'demo-description' },
})
export class DemoDescription {}

@Component({
  selector: 'demo-container',
  template: `<ng-content />`,
  styles: [
    `
      .demo-container {
        padding: 24px;
        max-width: 1200px;
        margin: 0 auto;
      }

      .demo-title {
        font-size: 24px;
        font-weight: 600;
        margin-bottom: 16px;
      }

      .demo-description {
        color: #6b7280;
        margin-bottom: 24px;
        line-height: 1.6;
      }

      code {
        background-color: rgb(245, 245, 245);
        color: rgb(0, 0, 0);
        border-radius: 4px;
        line-height: 1.8;
        font-size: 0.9em;
        font-weight: 400;
        padding: 0.2em 0.4em;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'demo-container d-flex flex-column gap-3',
  },
})
export class DemoContainer {}
