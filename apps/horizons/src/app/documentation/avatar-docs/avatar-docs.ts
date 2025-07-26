import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  AvatarComponent,
  AvatarShape,
  AvatarSize,
} from '@eam-js/components/avatar';
import { map } from 'rxjs';
import { DemoComponents } from '../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, AvatarComponent],
  template: `
    <demo-container>
      <demo-title>Avatar Component</demo-title>
      <demo-description>
        The <code>eamx-avatar</code> component allows you to display a single
        avatar with a customizable label, color, shape, and size.
      </demo-description>

      <demo-section title="Basic Usage" id="basic-usage">
        <eamx-avatar label="John Doe" color="#3b82f6" shape="circle" size="m" />
      </demo-section>

      <demo-section title="Label" id="label">
        <eamx-avatar
          [label]="label()"
          [shortLabel]="shortLabel()"
          color="#3b82f6"
          shape="circle"
          size="m"
        />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Label:
              <input formControlName="label" />
            </label>
            <label>
              Short Label:
              <input type="checkbox" formControlName="shortLabel" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section title="Sizes" id="sizes">
        <eamx-avatar label="A" color="#3b82f6" shape="circle" [size]="size()" />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Size:
              <select formControlName="size">
                <option value="s">Small</option>
                <option value="m">Medium</option>
                <option value="l">Large</option>
                <option value="xl">Extra Large</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section title="Shape" id="shape">
        <eamx-avatar label="A" color="#ff0000" [shape]="shape()" size="m" />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Shape:
              <select formControlName="shape">
                <option value="circle">Circle</option>
                <option value="square">Square</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section title="Color" id="color">
        <eamx-avatar
          label="Colored"
          [color]="color()"
          shape="circle"
          size="m"
        />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Color:
              <input type="color" formControlName="color" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section title="Icon & Image" id="icon-image">
        <eamx-avatar
          class="mr-3"
          icon="person"
          color="#3b82f6"
          shape="circle"
          size="m"
        />
        <eamx-avatar
          image="https://api.dicebear.com/9.x/bottts/svg"
          color="#3b82f6"
          shape="circle"
          size="m"
        />
      </demo-section>

      <demo-section title="Custom Styles" id="custom-styles">
        <eamx-avatar
          label="Styled"
          color="#f97316"
          shape="circle"
          size="m"
          [style]="{
            border: '2px solid #f97316',
          }"
        />
      </demo-section>

      <demo-section title="Sink" id="sink">
        <eamx-avatar
          [label]="label()"
          [shortLabel]="shortLabel()"
          [color]="color()"
          [shape]="shape()"
          [size]="size()"
        />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Label:
              <input formControlName="label" />
            </label>
            <label>
              Short Label:
              <input type="checkbox" formControlName="shortLabel" />
            </label>
            <label>
              Size:
              <select formControlName="size">
                <option value="s">Small</option>
                <option value="m">Medium</option>
                <option value="l">Large</option>
                <option value="xl">Extra Large</option>
              </select>
            </label>
            <label>
              Shape:
              <select formControlName="shape">
                <option value="circle">Circle</option>
                <option value="square">Square</option>
              </select>
            </label>
            <label>
              Color:
              <input type="color" formControlName="color" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>styleClass</code>: string - Additional CSS classes to apply
          </li>
          <li><code>style</code>: object - Inline styles to apply</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarDocs {
  private readonly labelControl = new FormControl('John Doe');
  private readonly shortLabelControl = new FormControl(false);
  private readonly sizeControl = new FormControl('m' as AvatarSize);
  private readonly shapeControl = new FormControl('circle' as AvatarShape);
  private readonly colorControl = new FormControl('#10b981' as string);

  protected readonly options = inject(FormBuilder).group({
    label: this.labelControl,
    shortLabel: this.shortLabelControl,
    size: this.sizeControl,
    shape: this.shapeControl,
    color: this.colorControl,
  });

  protected readonly label = toSignal(
    this.labelControl.valueChanges.pipe(map(v => v || 'John Doe')),
    { initialValue: 'John Doe' }
  );
  protected readonly shortLabel = toSignal(
    this.shortLabelControl.valueChanges.pipe(map(v => v || false)),
    { initialValue: false }
  );
  protected readonly size = toSignal(
    this.sizeControl.valueChanges.pipe(map(v => v || 'm')),
    { initialValue: 'm' }
  );
  protected readonly shape = toSignal(
    this.shapeControl.valueChanges.pipe(map(v => v || 'circle')),
    { initialValue: 'circle' }
  );
  protected readonly color = toSignal(
    this.colorControl.valueChanges.pipe(map(v => v || '#10b981')),
    { initialValue: '#10b981' }
  );
}
