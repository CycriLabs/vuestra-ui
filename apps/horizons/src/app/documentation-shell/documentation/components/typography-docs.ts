import { ChangeDetectionStrategy, Component } from '@angular/core';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents],
  template: `
    <demo-container>
      <demo-title>Typography</demo-title>
      <demo-description>
        Horizons provides a set of typography classes to style text elements
        consistently across the application. These classes cover various text
        types such as headings, body text, captions, and more.
      </demo-description>

      <demo-section id="headings" title="Headings">
        <h1 class="eamx-h1">Heading 1</h1>
        <h2 class="eamx-h2">Heading 2</h2>
        <h3 class="eamx-h3">Heading 3</h3>
        <h4 class="eamx-h4">Heading 4</h4>
        <h5 class="eamx-h5">Heading 5</h5>
        <h6 class="eamx-h6">Heading 6</h6>
      </demo-section>

      <demo-section id="sizing" title="Sizing">
        <div class="eamx-text-sm">Small Text</div>
        <div class="eamx-text-base">Base Text</div>
        <div class="eamx-text-lg">Large Text</div>
      </demo-section>

      <demo-section id="weights" title="Weights">
        <div class="eamx-text-normal">Normal Text</div>
        <div class="eamx-text-medium">Medium Text</div>
        <div class="eamx-text-semibold">Semibold Text</div>
        <div class="eamx-text-bold">Bold Text</div>
      </demo-section>

      <demo-section id="muted" title="Muted Text">
        <div class="eamx-text-muted-sm">This is muted small text.</div>
        <div class="eamx-text-muted">This is muted text.</div>
        <div class="eamx-text-muted-lg">This is muted large text.</div>
      </demo-section>

      <demo-section id="colors" title="Colors">
        <div class="eamx-text-primary">Primary Text</div>
        <div class="eamx-text-secondary">Secondary Text</div>
      </demo-section>

      <demo-section id="utilities" title="Utility Classes">
        <div class="text-primary">This text is colored primary.</div>
        <div class="text-secondary">This text is colored secondary.</div>
      </demo-section>

      <demo-section id="boxes" title="Boxes">
        <div class="flex flex-col gap-4">
          <div class="bg-primary text-on-primary rounded-lg p-4">
            This text is colored primary on primary background.
          </div>
          <div class="bg-secondary text-on-secondary rounded-lg p-4">
            This text is colored secondary on secondary background.
          </div>
        </div>
      </demo-section>

      <demo-section id="status" title="Status Text">
        <div class="text-success">Success Text</div>
        <div class="text-error">Error Text</div>
        <div class="text-warning">Warning Text</div>
        <div class="text-info">Info Text</div>
      </demo-section>

      <demo-section id="status-boxes" title="Status Boxes">
        <div class="flex flex-col gap-4">
          <div
            class="bg-success-container text-on-success-container rounded-lg p-4"
          >
            This text is colored success on success background.
          </div>
          <div
            class="bg-error-container text-on-error-container rounded-lg p-4"
          >
            This text is colored error on error background.
          </div>
          <div
            class="bg-warning-container text-on-warning-container rounded-lg p-4"
          >
            This text is colored warning on warning background.
          </div>
          <div class="bg-info-container text-on-info-container rounded-lg p-4">
            This text is colored info on info background.
          </div>
        </div>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TypographyDocs {}
