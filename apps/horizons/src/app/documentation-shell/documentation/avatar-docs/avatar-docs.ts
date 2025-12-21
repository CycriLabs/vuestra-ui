import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  AvatarComponent,
  AvatarShape,
  AvatarSize,
} from '@eam-js/components/avatar';
import { map } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, DemoComponents, AvatarComponent],
  template: `
    <demo-container>
      <demo-title>Avatar Component</demo-title>
      <demo-description>
        The <code>eamx-avatar</code> component allows you to display a single
        avatar with a customizable label, color, shape, and size.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-avatar color="#3b82f6" label="John Doe" shape="circle" size="m" />
      </demo-section>

      <demo-section id="label" title="Label">
        <eamx-avatar
          color="#3b82f6"
          shape="circle"
          size="m"
          [label]="label()"
          [shortLabel]="shortLabel()"
        />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Label:
              <input formControlName="label" />
            </label>
            <label>
              Short Label:
              <input formControlName="shortLabel" type="checkbox" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="sizes" title="Sizes">
        <eamx-avatar color="#3b82f6" label="A" shape="circle" [size]="size()" />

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

      <demo-section id="shape" title="Shape">
        <eamx-avatar color="#ff0000" label="A" size="m" [shape]="shape()" />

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

      <demo-section id="color" title="Color">
        <eamx-avatar
          label="Colored"
          shape="circle"
          size="m"
          [color]="color()"
        />

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Color:
              <input formControlName="color" type="color" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="icon-image" title="Icon & Image">
        <eamx-avatar
          class="mr-3"
          color="#3b82f6"
          icon="person"
          shape="circle"
          size="m"
        />
        <eamx-avatar
          color="#3b82f6"
          image="https://api.dicebear.com/9.x/bottts/svg"
          shape="circle"
          size="m"
        />
      </demo-section>

      <demo-section id="custom-styles" title="Custom Styles">
        <eamx-avatar
          color="#f97316"
          label="Styled"
          shape="circle"
          size="m"
          [style]="{
            border: '2px solid #f97316',
          }"
        />
      </demo-section>

      <demo-section id="sink" title="Sink">
        <eamx-avatar
          [color]="color()"
          [label]="label()"
          [shape]="shape()"
          [shortLabel]="shortLabel()"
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
              <input formControlName="shortLabel" type="checkbox" />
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
              <input formControlName="color" type="color" />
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
