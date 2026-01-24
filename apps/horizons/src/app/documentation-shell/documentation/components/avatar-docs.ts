import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  AvatarComponent,
  AvatarShape,
  AvatarSize,
} from '@eam-js/components/avatar';
import { DemoComponents } from '../../../../components/demo-components';

interface AvatarOptions {
  label: string;
  shortLabel: boolean;
  shape: AvatarShape;
  size: AvatarSize;
  color: string;
}

@Component({
  imports: [FormField, DemoComponents, AvatarComponent],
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
          [label]="optionsModel().label"
          [shortLabel]="optionsModel().shortLabel"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Label:
              <input [formField]="optionsForm.label" />
            </label>
            <label>
              Short Label:
              <input type="checkbox" [formField]="optionsForm.shortLabel" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="sizes" title="Sizes">
        <eamx-avatar
          color="#3b82f6"
          label="A"
          shape="circle"
          [size]="optionsModel().size"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Size:
              <select [formField]="optionsForm.size">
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
        <eamx-avatar
          color="#ff0000"
          label="A"
          size="m"
          [shape]="optionsModel().shape"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Shape:
              <select [formField]="optionsForm.shape">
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
          [color]="optionsModel().color"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Color:
              <input type="color" [formField]="optionsForm.color" />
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
          [style.border]="'2px solid #f97316'"
        />
      </demo-section>

      <demo-section id="sink" title="Sink">
        <eamx-avatar
          [color]="optionsModel().color"
          [label]="optionsModel().label"
          [shape]="optionsModel().shape"
          [shortLabel]="optionsModel().shortLabel"
          [size]="optionsModel().size"
        />

        <ng-template demo-controls>
          <form>
            <label>
              Label:
              <input [formField]="optionsForm.label" />
            </label>
            <label>
              Short Label:
              <input type="checkbox" [formField]="optionsForm.shortLabel" />
            </label>
            <label>
              Size:
              <select [formField]="optionsForm.size">
                <option value="s">Small</option>
                <option value="m">Medium</option>
                <option value="l">Large</option>
                <option value="xl">Extra Large</option>
              </select>
            </label>
            <label>
              Shape:
              <select [formField]="optionsForm.shape">
                <option value="circle">Circle</option>
                <option value="square">Square</option>
              </select>
            </label>
            <label>
              Color:
              <input type="color" [formField]="optionsForm.color" />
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
  protected readonly optionsModel = signal<AvatarOptions>({
    label: 'John Doe',
    shortLabel: false,
    shape: 'circle',
    size: 'm',
    color: '#10b981',
  });
  protected readonly optionsForm = form(this.optionsModel);
}
