import { Component, signal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { RadioGroupImports } from '@vuestra/components/radio-group';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    Button,
    FormField,
    FormFieldImports,
    FormRoot,
    DemoComponents,
    RadioGroupImports,
  ],
  template: `
    <demo-container>
      <demo-title>Radio Group Component</demo-title>
      <demo-description>
        The <code>vx-radio-group</code> component is used to create a group of
        radio buttons, allowing users to select one option from a set. It
        integrates seamlessly with Angular forms and provides accessibility
        features out of the box.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <label for="example-radio-group" vxLabel>
          Pick your favorite season
        </label>
        <vx-radio-group
          aria-labelledby="example-radio-group"
          id="example-radio-group"
          [(value)]="favoriteSeason"
        >
          @for (season of seasons; track season) {
            <vx-radio-button [value]="season">
              {{ season }}
            </vx-radio-button>
          }
        </vx-radio-group>
        <div>Your favorite season is: {{ favoriteSeason }}</div>
      </demo-section>

      <demo-section id="layout-orientation" title="Layout Orientation">
        <p>
          The radio group can be displayed in either a vertical or horizontal
          layout by setting the <code>orientation</code> input.
        </p>
        <vx-radio-group orientation="horizontal" [(value)]="favoriteSeason">
          @for (season of seasons; track season) {
            <vx-radio-button [value]="season">
              {{ season }}
            </vx-radio-button>
          }
        </vx-radio-group>
        <div>Your favorite season is: {{ favoriteSeason }}</div>
      </demo-section>

      <demo-section id="disabled-state" title="Disabled State">
        <p>
          You can disable the entire radio group by setting the
          <code>disabled</code> input to <code>true</code>.
        </p>
        <vx-radio-group disabled [(value)]="favoriteSeason">
          @for (season of seasons; track season) {
            <vx-radio-button [value]="season">
              {{ season }}
            </vx-radio-button>
          }
        </vx-radio-group>
        <div>Your favorite season is: {{ favoriteSeason }}</div>
      </demo-section>

      <demo-section id="readonly-state" title="Read-only State">
        <p>
          A read-only group stays focusable and isn't dimmed, but its selection
          can't be changed. Signal forms set <code>readonly</code> with the
          <code>readonly()</code> rule.
        </p>
        <vx-radio-group readonly [value]="favoriteSeason">
          @for (season of seasons; track season) {
            <vx-radio-button [value]="season">
              {{ season }}
            </vx-radio-button>
          }
        </vx-radio-group>
      </demo-section>

      <demo-section id="form-usage" title="Form Usage">
        <p>
          The radio group can be easily integrated with Angular forms using
          signal forms.
        </p>
        <form>
          <vx-radio-group [formField]="options.season">
            @for (season of seasons; track season) {
              <vx-radio-button [value]="season">
                {{ season }}
              </vx-radio-button>
            }
          </vx-radio-group>
        </form>
        <div>Your favorite season is: {{ optionsModel().season }}</div>
      </demo-section>

      <demo-section id="form-field-usage" title="Form Field">
        <p>
          In a <code>vx-form-field</code>, the group shows the required marker
          and its error once focus left the group or the form was submitted. An
          invalid submit focuses the checked or the first option. Label the
          group with <code>ariaLabelledby</code>.
        </p>
        <form class="flex flex-col items-start gap-4" [formRoot]="survey">
          <vx-form-field>
            <span id="radio-season-label" vxLabel>Season</span>
            <vx-radio-group
              ariaLabelledby="radio-season-label"
              orientation="horizontal"
              [formField]="survey.season"
            >
              @for (season of seasons; track season) {
                <vx-radio-button [value]="season">{{ season }}</vx-radio-button>
              }
            </vx-radio-group>
            <vx-hint>Pick your favorite season.</vx-hint>
          </vx-form-field>
          <button type="submit" vx-button>Submit</button>
        </form>
      </demo-section>

      <demo-section id="accessibility" title="Accessibility">
        <p>
          The <code>vx-radio-group</code> component includes built-in
          accessibility features such as ARIA roles and properties to ensure a
          better experience for users with assistive technologies.
        </p>
      </demo-section>
    </demo-container>
  `,
})
export class RadioGroupDocs {
  favoriteSeason = 'Spring';
  seasons: string[] = ['Winter', 'Spring', 'Summer', 'Autumn'];

  readonly optionsModel = signal({
    season: 'Winter',
  });
  readonly options = form(this.optionsModel);

  readonly survey = form(
    signal({ season: null as string | null }),
    path => required(path.season, { message: 'Please pick a season.' }),
    {
      submission: {
        action: async () => undefined,
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
