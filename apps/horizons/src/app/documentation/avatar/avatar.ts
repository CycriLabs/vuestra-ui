import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  AvatarComponent,
  AvatarShape,
  AvatarSize,
} from '@eam-js/components/avatar';
import { map } from 'rxjs';
import { DemoSection } from '../../../components/demo-section';

@Component({
  imports: [ReactiveFormsModule, AvatarComponent, DemoSection],
  template: `
    <div class="demo-container d-flex flex-column gap-3">
      <h2>Avatar Component</h2>
      <p>
        The AvatarComponent allows you to display a single avatar with a
        customizable label, color, shape, and size.
      </p>

      <demo-section title="Basic Usage" id="basic-usage">
        <div ngProjectAs="demo">
          <eamx-avatar
            label="John Doe"
            color="#3b82f6"
            shape="circle"
            size="m"
          />
        </div>
      </demo-section>

      <demo-section title="Label" id="label">
        <div ngProjectAs="demo">
          <eamx-avatar
            [label]="label()"
            [shortLabel]="shortLabel()"
            color="#3b82f6"
            shape="circle"
            size="m"
          />
        </div>

        <div ngProjectAs="controls">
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
        </div>
      </demo-section>

      <demo-section title="Sizes" id="sizes">
        <div ngProjectAs="demo">
          <eamx-avatar
            label="A"
            color="#3b82f6"
            shape="circle"
            [size]="size()"
          />
        </div>

        <div ngProjectAs="controls">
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
        </div>
      </demo-section>

      <demo-section title="Shape" id="shape">
        <div ngProjectAs="demo">
          <eamx-avatar label="A" color="#ff0000" [shape]="shape()" size="m" />
        </div>

        <div ngProjectAs="controls">
          <form [formGroup]="options">
            <label>
              Shape:
              <select formControlName="shape">
                <option value="circle">Circle</option>
                <option value="square">Square</option>
              </select>
            </label>
          </form>
        </div>
      </demo-section>

      <demo-section title="Color" id="color">
        <div ngProjectAs="demo">
          <eamx-avatar
            label="Colored"
            [color]="color()"
            shape="circle"
            size="m"
          />
        </div>

        <div ngProjectAs="controls">
          <form [formGroup]="options">
            <label>
              Color:
              <input type="color" formControlName="color" />
            </label>
          </form>
        </div>
      </demo-section>

      <demo-section title="Icon & Image" id="icon-image">
        <div ngProjectAs="demo">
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
        </div>
      </demo-section>

      <demo-section title="Custom Styles" id="custom-styles">
        <div ngProjectAs="demo">
          <eamx-avatar
            label="Styled"
            color="#f97316"
            shape="circle"
            size="m"
            [style]="{
              border: '2px solid #f97316',
            }"
          />
        </div>
      </demo-section>

      <demo-section title="Sink" id="sink">
        <div ngProjectAs="demo">
          <eamx-avatar
            [label]="label()"
            [shortLabel]="shortLabel()"
            [color]="color()"
            [shape]="shape()"
            [size]="size()"
          />
        </div>

        <div ngProjectAs="controls">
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
        </div>
      </demo-section>

      <demo-section title="API Reference" id="api-reference">
        <div class="api-docs" ngProjectAs="demo">
          <h4>AvatarComponent Inputs</h4>
          <ul>
            <li>
              <code>styleClass</code>: string - Additional CSS classes to apply
            </li>
            <li><code>style</code>: object - Inline styles to apply</li>
          </ul>
        </div>
      </demo-section>
    </div>
  `,
  styles: `
    .demo-container {
      padding: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .demo-section {
      margin-bottom: 32px;
      padding: 20px;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      background-color: #ffffff;
    }

    .size-demo {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 24px;
    }

    .size-example {
      padding: 16px;
      border: 1px solid #f3f4f6;
      border-radius: 6px;
      background-color: #f9fafb;
    }

    .api-docs {
      background-color: #f8fafc;
      padding: 16px;
      border-radius: 6px;
      border-left: 4px solid #3b82f6;
    }

    .api-docs ul {
      margin: 8px 0;
      padding-left: 20px;
    }

    .api-docs li {
      margin-bottom: 4px;
    }

    .api-docs code {
      background-color: #e5e7eb;
      padding: 2px 4px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 13px;
    }

    .api-docs pre {
      background-color: #1f2937;
      color: #f9fafb;
      padding: 12px;
      border-radius: 6px;
      overflow-x: auto;
      margin: 12px 0;
    }

    .api-docs pre code {
      background-color: transparent;
      padding: 0;
      color: inherit;
    }

    .custom-group {
      /* Example custom styling */
      padding: 8px;
      background-color: #f3f4f6;
      border-radius: 12px;
    }

    h2 {
      color: #111827;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 8px;
      margin-bottom: 24px;
    }

    p {
      color: #6b7280;
      margin-bottom: 24px;
      line-height: 1.6;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Avatar {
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
