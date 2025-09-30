import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DividerComponent } from '@eam-js/components/divider';
import { map } from 'rxjs';
import { DemoComponents } from '../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, DividerComponent],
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
          [color]="color()"
          [inset]="inset()"
          [opacity]="opacity()"
          [thickness]="thickness()"
          [vertical]="vertical()"
        />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Inset:
              <input formControlName="inset" type="checkbox" />
            </label>
            <label>
              Vertical:
              <input formControlName="vertical" type="checkbox" />
            </label>
            <label>
              Thickness:
              <input
                formControlName="thickness"
                max="10"
                min="1"
                type="range"
              />
            </label>
            <label>
              Opacity:
              <input
                formControlName="opacity"
                max="1"
                min="0"
                step="0.1"
                type="range"
              />
            </label>
            <label>
              Color:
              <input
                formControlName="color"
                placeholder="e.g. red"
                type="text"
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
  protected readonly options = inject(FormBuilder).group({
    inset: [false],
    vertical: [false],
    thickness: [1],
    opacity: [1],
    color: [''],
  });

  protected readonly inset = toSignal(
    this.options.controls.inset.valueChanges.pipe(map(v => v || false)),
    { initialValue: false }
  );
  protected readonly vertical = toSignal(
    this.options.controls.vertical.valueChanges.pipe(map(v => v || false)),
    { initialValue: false }
  );
  protected readonly thickness = toSignal(
    this.options.controls.thickness.valueChanges.pipe(map(v => v || 1)),
    { initialValue: 1 }
  );
  protected readonly opacity = toSignal(
    this.options.controls.opacity.valueChanges.pipe(map(v => v || 1)),
    { initialValue: 1 }
  );
  protected readonly color = toSignal(
    this.options.controls.color.valueChanges.pipe(map(v => v || '')),
    { initialValue: '' }
  );
}
