import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';
import { FormFieldImports } from '@vuestra/components/form-field';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, FormField, FormFieldImports, SelectButtonImports],
  template: `
    <demo-container>
      <demo-title>Select Button Component</demo-title>
      <demo-description>
        The <code>vx-select-button</code> component is a segmented control to
        pick one of a few options, e.g. a view or a destination, or with
        <code>multiple</code> any number of them. For many options, use
        <code>vx-select</code> instead.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-select-button
          aria-label="Season"
          [items]="seasons"
          [(value)]="season"
        />
        <p>Selected: {{ season() }}</p>
      </demo-section>

      <demo-section id="objects" title="Objects, Icons and Disabled Options">
        <p>
          <code>bindLabel</code>, <code>bindValue</code>,
          <code>bindIcon</code> and <code>bindDisabled</code> read the
          properties of object items.
        </p>
        <vx-select-button
          aria-label="View"
          bindDisabled="disabled"
          bindIcon="icon"
          bindLabel="label"
          bindValue="id"
          [items]="views"
          [(value)]="view"
        />
        <p>Selected: {{ view() }}</p>
      </demo-section>

      <demo-section id="icon-only" title="Icon Only">
        <p>
          With <code>iconOnly</code>, the labels become tooltips and accessible
          names.
        </p>
        <vx-select-button
          aria-label="View"
          bindDisabled="disabled"
          bindIcon="icon"
          bindLabel="label"
          bindValue="id"
          iconOnly
          [items]="views"
          [(value)]="view"
        />
      </demo-section>

      <demo-section id="multiple" title="Multiple">
        <p>
          With <code>multiple</code>, any number of options can be selected. The
          value is an array in the order of the options.
        </p>
        <vx-select-button
          aria-label="Weekdays"
          multiple
          [items]="weekdays"
          [(value)]="selectedWeekdays"
        />
        <p>Selected: {{ selectedWeekdays()?.join(', ') }}</p>
      </demo-section>

      <demo-section id="projected" title="Projected Options">
        <p>Project <code>vx-select-button-option</code>s for custom content.</p>
        <vx-select-button aria-label="Destination" [(value)]="destination">
          <vx-select-button-option icon="inbox" value="inbox">
            Inbox
          </vx-select-button-option>
          <vx-select-button-option icon="timer" value="scratch">
            Scratch
          </vx-select-button-option>
          <vx-select-button-option value="append">
            Append to <strong>note</strong>
          </vx-select-button-option>
        </vx-select-button>
        <p>Selected: {{ destination() }}</p>
      </demo-section>

      <demo-section id="sizes" title="Sizes and States">
        <div class="flex flex-col items-start gap-3">
          <vx-select-button
            aria-label="Season"
            size="sm"
            [items]="seasons"
            [(value)]="season"
          />
          <vx-select-button
            aria-label="Season"
            size="lg"
            [items]="seasons"
            [(value)]="season"
          />
          <vx-select-button
            aria-label="Season"
            disabled
            [items]="seasons"
            [(value)]="season"
          />
        </div>
      </demo-section>

      <demo-section id="form-usage" title="Form Usage">
        <vx-form-field>
          <div id="priority-label" vxLabel>Priority</div>
          <vx-select-button
            aria-labelledby="priority-label"
            [formField]="form.priority"
            [items]="priorities"
          />
        </vx-form-field>
        <p>Value: {{ model().priority ?? 'none' }}</p>
      </demo-section>

      <demo-section id="accessibility" title="Accessibility">
        <p>
          The select button is a <code>radiogroup</code> of <code>radio</code>s.
          Only the selected option is in the tab order; the arrow keys move the
          selection (mirrored right to left), Home and End jump to the first and
          last option, and Space or Enter select the focused option. Disabled
          options are skipped. Label the group with <code>aria-label</code> or
          <code>aria-labelledby</code>.
        </p>
        <p>
          With <code>multiple</code>, it is a <code>group</code> of
          <code>checkbox</code>es: the arrow keys only move the focus, and Space
          or Enter toggle the focused option.
        </p>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>value</code>: model - The selected value, or with
            <code>multiple</code> the array of selected values
          </li>
          <li>
            <code>multiple</code>: boolean - Lets any number of options be
            selected
          </li>
          <li>
            <code>items</code>: unknown[] - The options; strings or objects
          </li>
          <li>
            <code>bindLabel</code>, <code>bindValue</code>,
            <code>bindIcon</code>, <code>bindDisabled</code>: string -
            Properties of object items; without <code>bindValue</code>, the item
            itself is the value
          </li>
          <li>
            <code>compareWith</code>: (a, b) =&gt; boolean - Matches values, by
            default by identity or <code>id</code>
          </li>
          <li>
            <code>iconOnly</code>: boolean - Shows only the icons of the items
          </li>
          <li><code>size</code>: 'sm' | 'default' | 'lg'</li>
          <li>
            <code>disabled</code>, <code>readonly</code>, <code>required</code>:
            boolean - Also set by signal forms
          </li>
          <li>
            <code>touch</code>: output - Focus left the group; marks the form
            field as touched
          </li>
          <li>
            <code>vx-select-button-option</code>: <code>value</code>,
            <code>icon</code> and <code>disabled</code> inputs
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class SelectButtonDocs {
  protected readonly seasons = ['Winter', 'Spring', 'Summer', 'Autumn'];
  protected readonly season = signal('Spring');
  protected readonly weekdays = [
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
    'Sat',
    'Sun',
  ];
  protected readonly selectedWeekdays = signal<string[] | null>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
  ]);

  protected readonly views = [
    { id: 'list', label: 'List', icon: 'view_list' },
    { id: 'board', label: 'Board', icon: 'view_kanban' },
    { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
    { id: 'map', label: 'Map', icon: 'map', disabled: true },
  ];
  protected readonly view = signal('list');

  protected readonly destination = signal('inbox');

  protected readonly priorities = ['Low', 'Medium', 'High'];
  protected readonly model = signal({ priority: null as string | null });
  protected readonly form = form(this.model, path => required(path.priority));
}
