import { Component, signal } from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { InteractiveInput } from '@vuestra/components/interactive-input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    AttributeComponent,
    AttributeListComponent,
    DemoComponents,
    InteractiveInput,
  ],
  template: `
    <demo-container>
      <demo-title>Interactive Input Component</demo-title>
      <demo-description>
        The <code>vx-interactive-input</code> component shows a value as text
        and turns into an input when clicked, to edit a single value in place,
        e.g. in a details view.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-attribute-list class="max-w-md">
          <vx-attribute key="Name">
            <vx-interactive-input ariaLabel="Name" [(value)]="name" />
          </vx-attribute>
          <vx-attribute key="Hours">
            <vx-interactive-input
              ariaLabel="Hours"
              type="number"
              [(value)]="hours"
            />
          </vx-attribute>
          <vx-attribute key="Owner">
            <vx-interactive-input ariaLabel="Owner" [(value)]="owner" />
          </vx-attribute>
        </vx-attribute-list>
        <p class="text-muted-foreground mt-3 text-sm">
          Click a value or press Enter on it, change it and press Enter to save.
          Escape or a click outside cancels. After Enter or Escape the focus
          returns to the value.
        </p>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>type</code>: 'text' | 'number' | 'password' - Type of the
            input; numbers are shown in the locale's format
          </li>
          <li>
            <code>value</code>: string | number | undefined - The value;
            <code>-</code> is shown without one
          </li>
          <li>
            <code>ariaLabel</code>: string - Accessible name of the input; the
            value's button is named after it and the value
          </li>
          <li>
            <code>valueChange</code>: output - The saved value, only when it
            changed; with <code>[(value)]</code> for two-way binding
          </li>
        </ul>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            The text is a focusable button that opens and focuses the input with
            Enter or Space. Enter and Escape return the focus to it.
          </li>
          <li>
            Set <code>ariaLabel</code> to the visible label, e.g. the key of the
            <code>vx-attribute</code>, so the input and the button are named on
            their own. Don't rely on it in forms; use a
            <code>vx-form-field</code> there.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class InteractiveInputDocs {
  protected readonly name = signal<string | number | undefined>(
    'Website relaunch'
  );
  protected readonly hours = signal<string | number | undefined>(1280.5);
  protected readonly owner = signal<string | number | undefined>(undefined);
}
