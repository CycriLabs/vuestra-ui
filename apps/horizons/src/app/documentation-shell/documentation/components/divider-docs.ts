import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
} from '@angular/core';
import { apply, form } from '@angular/forms/signals';
import { Divider } from '@eam-js/components/divider';
import { PropertyDefinition } from '@eam-js/properties/api';
import {
  createPropertyValues,
  propertiesSchema,
} from '@eam-js/properties/shared';
import { PropertyForm } from '@eam-js/properties/ui';
import { DemoComponents } from '../../../../components/demo-components';

const DIVIDER_PROPERTIES: PropertyDefinition[] = [
  { key: 'inset', name: 'Inset', type: 'checkbox', defaultValue: false },
  { key: 'vertical', name: 'Vertical', type: 'checkbox', defaultValue: false },
  {
    key: 'thickness',
    name: 'Thickness',
    type: 'number',
    min: 1,
    max: 10,
    step: 0.5,
    defaultValue: 1,
  },
  {
    key: 'opacity',
    name: 'Opacity',
    type: 'range',
    min: 0,
    max: 1,
    step: 0.1,
    defaultValue: 1,
  },
  {
    key: 'color',
    name: 'Color',
    type: 'color',
    defaultValue: '#000000',
  },
];

@Component({
  imports: [DemoComponents, Divider, PropertyForm],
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
          [color]="options().color"
          [inset]="options().inset"
          [opacity]="options().opacity"
          [thickness]="options().thickness"
          [vertical]="options().vertical"
        />

        <ng-template demo-controls>
          <property-form
            [definitions]="definitions"
            [field]="form['properties']"
          />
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
  protected readonly definitions = DIVIDER_PROPERTIES;

  protected readonly model = signal({
    properties: createPropertyValues(DIVIDER_PROPERTIES),
  });
  protected readonly form = form(this.model, path => {
    apply(path.properties, propertiesSchema(DIVIDER_PROPERTIES));
  });

  protected readonly options = computed(() => {
    const props = this.model().properties;
    return {
      inset: (props['inset'] as boolean) ?? false,
      vertical: (props['vertical'] as boolean) ?? false,
      thickness: (props['thickness'] as number) ?? 1,
      opacity: (props['opacity'] as number) ?? 1,
      color: (props['color'] as string) ?? '',
    };
  });
}
