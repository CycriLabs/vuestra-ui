import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Button, type ButtonVariants } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { DemoComponents } from '../../../../components/demo-components';

interface ButtonOptions {
  variant: NonNullable<ButtonVariants['variant']>;
  size: NonNullable<ButtonVariants['size']>;
  disabled: boolean;
  loading: boolean;
}

@Component({
  imports: [FormField, DemoComponents, Button, Icon, LoadingButtonDirective],
  template: `
    <demo-container>
      <demo-title>Button Component</demo-title>
      <demo-description>
        The <code>vxButton</code> directive is used to style native button
        elements with various variants and sizes to fit the needs of your
        application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <button vxButton>Click me</button>
      </demo-section>

      <demo-section id="size" title="Size">
        <div class="flex flex-col gap-4">
          <button size="sm" vxButton>Small</button>
          <button size="default" vxButton>Default</button>
          <button size="lg" vxButton>Large</button>
        </div>
      </demo-section>

      <demo-section id="variant" title="Variant">
        <div class="flex flex-col gap-4">
          <button variant="default" vxButton>Default</button>
          <button variant="secondary" vxButton>Secondary</button>
          <button variant="destructive" vxButton>Destructive</button>
          <button variant="outline" vxButton>Outline</button>
          <button variant="link" vxButton>Link</button>
        </div>
      </demo-section>

      <demo-section id="icons" title="Icons">
        <div class="flex flex-col gap-4">
          <div class="flex gap-4">
            <button aria-label="Like" size="sm" vxButton>
              <vx-icon>thumb_up</vx-icon>
            </button>

            <button aria-label="Like" size="default" vxButton>
              <vx-icon>thumb_up</vx-icon>
            </button>

            <button aria-label="Like" size="lg" vxButton>
              <vx-icon>thumb_up</vx-icon>
            </button>
          </div>

          <div class="flex gap-4">
            <button size="sm" vxButton>
              Like
              <vx-icon>thumb_up</vx-icon>
            </button>

            <button size="default" vxButton>
              Like
              <vx-icon>thumb_up</vx-icon>
            </button>

            <button size="lg" vxButton>
              Like
              <vx-icon>thumb_up</vx-icon>
            </button>
          </div>

          <div class="flex gap-4">
            <button size="sm" vxButton>
              <vx-icon>thumb_up</vx-icon>
              Like
            </button>

            <button size="default" vxButton>
              <vx-icon>thumb_up</vx-icon>
              Like
            </button>

            <button size="lg" vxButton>
              <vx-icon>thumb_up</vx-icon>
              Like
            </button>
          </div>
        </div>
      </demo-section>

      <demo-section id="loading-state" title="Loading State">
        <button vxButton [loading]="true">Submit</button>
      </demo-section>

      <demo-section id="kitchen-sink" title="Kitchen Sink">
        <button
          vxButton
          [disabled]="optionsModel().disabled"
          [loading]="optionsModel().loading"
          [size]="optionsModel().size"
          [variant]="optionsModel().variant"
        >
          Default
        </button>

        <ng-template demo-controls>
          <form>
            <label>
              Variant:
              <select [formField]="options.variant">
                <option value="default">Default</option>
                <option value="destructive">Destructive</option>
                <option value="secondary">Secondary</option>
                <option value="outline">Outline</option>
                <option value="link">Link</option>
              </select>
            </label>

            <label>
              Size:
              <select [formField]="options.size">
                <option value="sm">Small</option>
                <option value="default">Default</option>
                <option value="lg">Large</option>
              </select>
            </label>

            <label>
              Disabled:
              <input type="checkbox" [formField]="options.disabled" />
            </label>

            <label>
              Loading:
              <input type="checkbox" [formField]="options.loading" />
            </label>
          </form>
        </ng-template>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>label</code>: string - Sets the label text</li>
          <li>
            <code>size</code>: 'default' | 'sm' | 'lg' - Sets the size of the
            button
          </li>
          <li>
            <code>variant</code>: 'default' | 'destructive' | 'secondary' |
            'outline' | 'link' - Sets the variant of the button
          </li>
          <li>
            <code>loading</code>: boolean - Shows a spinner before the label;
            import <code>LoadingButtonDirective</code> from
            <code>@vuestra/components/loading-button</code>. It doesn't disable
            the button, so also bind <code>disabled</code> to avoid double
            submits.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class ButtonDocs {
  readonly optionsModel = signal<ButtonOptions>({
    variant: 'default',
    size: 'default',
    disabled: false,
    loading: false,
  });
  readonly options = form(this.optionsModel);
}
