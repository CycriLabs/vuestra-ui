import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { DemoSection } from '../../../components/demo-section';

@Component({
  imports: [ReactiveFormsModule, DemoSection],
  template: `
    <div class="demo-container d-flex flex-column gap-3">
      <h2>Empty states</h2>
      <p>
        The <code>eamx-empty-state</code> component is used to indicate that a
        list is empty or that no search results were found.
      </p>

      <demo-section title="Basic Usage" id="basic-usage">
        <div ngProjectAs="demo">TODO</div>
      </demo-section>

      <demo-section title="Sink" id="sink">
        <div ngProjectAs="demo">TODO</div>
      </demo-section>
    </div>
  `,
  styles: `
    .demo-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .demo-section {
      margin-bottom: 32px;
      padding: 20px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      background-color: #ffffff;
    }

    .size-demo {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
    }

    .size-example {
      padding: 16px;
      border: 1px solid #f3f4f6;
      border-radius: 6px;
      background-color: #f9fafb;
    }

    .api-docs {
      background-color: #f8fafc;
      padding: 16px;
      border-radius: 6px;
      border-left: 4px solid #3b82f6;
    }

    .api-docs ul {
      margin: 8px 0;
      padding-left: 20px;
    }

    .api-docs li {
      margin-bottom: 4px;
    }

    .api-docs code {
      background-color: #e5e7eb;
      padding: 2px 4px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 13px;
    }

    .api-docs pre {
      background-color: #1f2937;
      color: #f9fafb;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      margin: 12px 0;
    }

    .api-docs pre code {
      background-color: transparent;
      padding: 0;
      color: inherit;
    }

    .custom-group {
      /* Example custom styling */
      padding: 8px;
      background-color: #f3f4f6;
      border-radius: 12px;
    }

    h2 {
      color: #111827;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 8px;
      margin-bottom: 24px;
    }

    p {
      color: #6b7280;
      margin-bottom: 24px;
      line-height: 1.6;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateDocs {
  private readonly labelControl = new FormControl('John Doe');

  protected readonly options = inject(FormBuilder).group({
    label: this.labelControl,
  });

  protected readonly label = toSignal(
    this.labelControl.valueChanges.pipe(map(v => v || 'John Doe')),
    { initialValue: 'John Doe' }
  );

  clearFilters() {
    // Logic to clear filters
    console.log('Filters cleared');
  }
}
