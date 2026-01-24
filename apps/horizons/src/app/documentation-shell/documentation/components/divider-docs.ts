import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form, max, min } from '@angular/forms/signals';
import { Divider } from '@eam-js/components/divider';
import { DemoComponents } from '../../../../components/demo-components';

interface DividerOptions {
  inset: boolean;
  vertical: boolean;
  thickness: number;
  opacity: number;
  color: string;
}

@Component({
  imports: [FormField, DemoComponents, Divider],
  template: `
    <demo-container>
      <demo-title>Divider Component</demo-title>
      <demo-description>
        The <code>eamx-divider</code> component is used to separate sections of
        lists or layouts.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-divider
          length="100px"
          [color]="optionsModel().color"
          [inset]="optionsModel().inset"
          [opacity]="optionsModel().opacity"
          [thickness]="optionsModel().thickness"
          [vertical]="optionsModel().vertical"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Inset:
              <input type="checkbox" [formField]="optionsForm.inset" />
            </label>
            <label>
              Vertical:
              <input type="checkbox" [formField]="optionsForm.vertical" />
            </label>
            <label>
              Thickness:
              <input type="range" [formField]="optionsForm.thickness" />
            </label>
            <label>
              Opacity:
              <input
                step="0.1"
                type="range"
                [formField]="optionsForm.opacity"
              />
            </label>
            <label>
              Color:
              <input
                placeholder="e.g. red"
                type="text"
                [formField]="optionsForm.color"
              />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>color</code>: string - Sets the color of the divider</li>
          <li>
            <code>inset</code>: boolean - Moves the divider 72px to the right
            (horizontal) or adds margin (vertical)
          </li>
          <li>
            <code>length</code>: string | number - Sets a specific length for
            the divider
          </li>
          <li>
            <code>opacity</code>: string | number - Controls the opacity of the
            divider (0-1)
          </li>
          <li>
            <code>thickness</code>: string | number - Sets the thickness of the
            divider
          </li>
          <li>
            <code>vertical</code>: boolean - Makes the divider vertical instead
            of horizontal
          </li>
          <li><code>role</code>: string - ARIA role attribute</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DividerDocs {
  readonly optionsModel = signal<DividerOptions>({
    inset: false,
    vertical: false,
    thickness: 1,
    opacity: 1,
    color: '',
  });
  readonly optionsForm = form(this.optionsModel, schemaPath => {
    min(schemaPath.thickness, 1, {
      message: 'The thickness must be at least 1',
    });
    max(schemaPath.thickness, 10, {
      message: 'The thickness cannot be more than 10',
    });
    min(schemaPath.opacity, 0, {
      message: 'The opacity must be at least 0',
    });
    max(schemaPath.opacity, 1, {
      message: 'The opacity cannot be more than 1',
    });
  });
}
