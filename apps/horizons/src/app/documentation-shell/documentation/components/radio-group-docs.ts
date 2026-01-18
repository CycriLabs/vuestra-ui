import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { Label } from '@eam-js/components/form-field';
import { RadioGroupImports } from '@eam-js/components/radio-group';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [FormField, DemoComponents, Label, RadioGroupImports],
  template: `
    <demo-container>
      <demo-title>Radio Group Component</demo-title>
      <demo-description>
        The <code>eamx-radio-group</code> component is used to create a group of
        radio buttons, allowing users to select one option from a set. It
        integrates seamlessly with Angular forms and provides accessibility
        features out of the box.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <label eamxLabel for="example-radio-group">
          Pick your favorite season
        </label>
        <eamx-radio-group
          aria-labelledby="example-radio-group"
          id="example-radio-group"
          [(value)]="favoriteSeason"
        >
          @for (season of seasons; track season) {
            <eamx-radio-button [value]="season">
              {{ season }}
            </eamx-radio-button>
          }
        </eamx-radio-group>
        <div>Your favorite season is: {{ favoriteSeason }}</div>
      </demo-section>

      <demo-section id="layout-orientation" title="Layout Orientation">
        <p>
          The radio group can be displayed in either a vertical or horizontal
          layout by setting the <code>orientation</code> input.
        </p>
        <eamx-radio-group orientation="horizontal" [(value)]="favoriteSeason">
          @for (season of seasons; track season) {
            <eamx-radio-button [value]="season">
              {{ season }}
            </eamx-radio-button>
          }
        </eamx-radio-group>
        <div>Your favorite season is: {{ favoriteSeason }}</div>
      </demo-section>

      <demo-section id="disabled-state" title="Disabled State">
        <p>
          You can disable the entire radio group by setting the
          <code>disabled</code> input to <code>true</code>.
        </p>
        <eamx-radio-group disabled [(value)]="favoriteSeason">
          @for (season of seasons; track season) {
            <eamx-radio-button [value]="season">
              {{ season }}
            </eamx-radio-button>
          }
        </eamx-radio-group>
        <div>Your favorite season is: {{ favoriteSeason }}</div>
      </demo-section>

      <demo-section id="form-usage" title="Form Usage">
        <p>
          The radio group can be easily integrated with Angular forms using
          signal forms.
        </p>
        <form>
          <eamx-radio-group [formField]="options.season">
            @for (season of seasons; track season) {
              <eamx-radio-button [value]="season">
                {{ season }}
              </eamx-radio-button>
            }
          </eamx-radio-group>
        </form>
        <div>Your favorite season is: {{ optionsModel().season }}</div>
      </demo-section>

      <demo-section id="accessibility" title="Accessibility">
        <p>
          The <code>eamx-radio-group</code> component includes built-in
          accessibility features such as ARIA roles and properties to ensure a
          better experience for users with assistive technologies.
        </p>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioGroupDocs {
  favoriteSeason = 'Spring';
  seasons: string[] = ['Winter', 'Spring', 'Summer', 'Autumn'];

  readonly optionsModel = signal({
    season: 'Winter',
  });
  readonly options = form(this.optionsModel);
}
