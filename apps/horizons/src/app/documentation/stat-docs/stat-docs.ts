import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Stat, StatActions, Stats } from '@eam-js/components/stat';
import { map } from 'rxjs';
import { DemoComponents } from '../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, Stats, Stat, StatActions],
  template: `
    <demo-container>
      <demo-title>Stat Component</demo-title>
      <demo-description>
        The <code>eamx-stat</code> component is used to display a statistical
        value.
      </demo-description>

      <demo-section title="Basic Usage" id="basic-usage">
        <eamx-stat title="Basic Stat" value="100" description="Increased" />
      </demo-section>

      <demo-section title="With Actions" id="with-actions">
        <eamx-stat
          title="Stat with Actions"
          value="200"
          description="Decreased"
        >
          <ng-template stat-actions>
            <button>Action 1</button>
            <button>Action 2</button>
          </ng-template>
        </eamx-stat>
      </demo-section>

      <demo-section title="Stats" id="stats">
        <eamx-stats [direction]="direction()">
          <eamx-stat
            title="Stat 1"
            value="300"
            description="Stable"
            label="Label 1"
          />
          <eamx-stat
            title="Stat 2"
            value="400"
            description="Improved"
            label="Label 2"
          />
          <eamx-stat
            title="Stat 3"
            value="500"
            description="Declined"
            label="Label 3"
          />
        </eamx-stats>

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Direction:
              <select formControlName="direction">
                <option value="horizontal">Horizontal</option>
                <option value="vertical">Vertical</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>direction</code>: 'horizontal' | 'vertical' - Sets the
            direction of the stat container
          </li>
          <li><code>title</code>: string - The title of the stat</li>
          <li><code>value</code>: string - The value displayed in the stat</li>
          <li><code>description</code>: string - A description for the stat</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatDocs {
  private readonly directionControl = new FormControl<
    'horizontal' | 'vertical'
  >('horizontal');

  protected readonly options = inject(FormBuilder).group({
    direction: this.directionControl,
  });

  protected readonly direction = toSignal(
    this.directionControl.valueChanges.pipe(map(v => v || 'horizontal')),
    { initialValue: 'horizontal' }
  );
}
