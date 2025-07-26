import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { DemoComponents } from '../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents],
  template: `
    <demo-container>
      <demo-title>Empty states</demo-title>
      <demo-description>
        The <code>eamx-empty-state</code> component is used to indicate that a
        list is empty or that no search results were found.
      </demo-description>

      <demo-section title="Basic Usage" id="basic-usage">
        <div ngProjectAs="demo">TODO</div>
      </demo-section>

      <demo-section title="Sink" id="sink">
        <div ngProjectAs="demo">TODO</div>
      </demo-section>
    </demo-container>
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
