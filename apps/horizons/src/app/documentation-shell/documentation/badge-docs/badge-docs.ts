import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { BadgeComponent, BadgeType } from '@eam-js/components/badge';
import { map } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, BadgeComponent],
  template: `
    <demo-container>
      <demo-title>Badge Component</demo-title>
      <demo-description>
        The <code>eamx-badge</code> component allows you to display a badge with
        a customizable label, color, and size.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-badge />
      </demo-section>

      <demo-section id="count" title="Count">
        <eamx-badge [count]="10"> Notifications </eamx-badge>
      </demo-section>

      <demo-section id="type" title="Type">
        <eamx-badge [type]="type()" />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Type:
              <select formControlName="type">
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="success">Success</option>
                <option value="danger">Danger</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="sink" title="Sink">
        <eamx-badge [outline]="outline()" [pill]="pill()" [type]="type()">
          {{ label() }}
        </eamx-badge>

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Label:
              <input formControlName="label" type="text" />
            </label>
            <label>
              Type:
              <select formControlName="type">
                <option value="primary">Primary</option>
                <option value="secondary">Secondary</option>
                <option value="success">Success</option>
                <option value="danger">Danger</option>
                <option value="warning">Warning</option>
                <option value="info">Info</option>
              </select>
            </label>
            <label>
              Pill:
              <input formControlName="pill" type="checkbox" />
            </label>
            <label>
              Outline:
              <input formControlName="outline" type="checkbox" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>count</code>: number - The count value of the badge</li>
          <li><code>type</code>: BadgeType - The type of the badge</li>
          <li><code>pill</code>: boolean - Whether the badge is pill-shaped</li>
          <li><code>outline</code>: boolean - Whether the badge is outlined</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeDocs {
  private readonly labelControl = new FormControl<string>('Badge');
  private readonly typeControl = new FormControl<BadgeType>(
    'primary' satisfies BadgeType
  );
  private readonly pillControl = new FormControl(false);
  private readonly outlineControl = new FormControl(false);

  protected readonly options = inject(FormBuilder).group({
    label: this.labelControl,
    type: this.typeControl,
    pill: this.pillControl,
    outline: this.outlineControl,
  });

  protected readonly label = toSignal(
    this.labelControl.valueChanges.pipe(map(v => v ?? 'Badge')),
    { initialValue: 'Badge' }
  );
  protected readonly type = toSignal(
    this.typeControl.valueChanges.pipe(map(v => v || 'primary')),
    { initialValue: 'primary' }
  );
  protected readonly pill = toSignal(
    this.pillControl.valueChanges.pipe(map(v => v || false)),
    { initialValue: false }
  );
  protected readonly outline = toSignal(
    this.outlineControl.valueChanges.pipe(map(v => v || false)),
    { initialValue: false }
  );
}
