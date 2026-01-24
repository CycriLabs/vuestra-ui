import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { Button, type ButtonVariants } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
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
        The <code>eamxButton</code> directive is used to style native button
        elements with various variants and sizes to fit the needs of your
        application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <button eamxButton>Click me</button>
      </demo-section>

      <demo-section id="size" title="Size">
        <div class="flex flex-col gap-4">
          <button eamxButton size="sm">Small</button>
          <button eamxButton size="default">Default</button>
          <button eamxButton size="lg">Large</button>
        </div>
      </demo-section>

      <demo-section id="variant" title="Variant">
        <div class="flex flex-col gap-4">
          <button eamxButton variant="default">Default</button>
          <button eamxButton variant="secondary">Secondary</button>
          <button eamxButton variant="destructive">Destructive</button>
          <button eamxButton variant="outline">Outline</button>
          <button eamxButton variant="link">Link</button>
        </div>
      </demo-section>

      <demo-section id="icons" title="Icons">
        <div class="flex flex-col gap-4">
          <div class="flex gap-4">
            <button eamxButton size="sm">
              <eamx-icon>thumb_up</eamx-icon>
            </button>

            <button eamxButton size="default">
              <eamx-icon>thumb_up</eamx-icon>
            </button>

            <button eamxButton size="lg">
              <eamx-icon>thumb_up</eamx-icon>
            </button>
          </div>

          <div class="flex gap-4">
            <button eamxButton size="sm">
              Like
              <eamx-icon>thumb_up</eamx-icon>
            </button>

            <button eamxButton size="default">
              Like
              <eamx-icon>thumb_up</eamx-icon>
            </button>

            <button eamxButton size="lg">
              Like
              <eamx-icon>thumb_up</eamx-icon>
            </button>
          </div>

          <div class="flex gap-4">
            <button eamxButton size="sm">
              <eamx-icon>thumb_up</eamx-icon>
              Like
            </button>

            <button eamxButton size="default">
              <eamx-icon>thumb_up</eamx-icon>
              Like
            </button>

            <button eamxButton size="lg">
              <eamx-icon>thumb_up</eamx-icon>
              Like
            </button>
          </div>
        </div>
      </demo-section>

      <demo-section id="loading-state" title="Loading State">
        <button eamxButton [loading]="true">Submit</button>
      </demo-section>

      <demo-section id="kitchen-sink" title="Kitchen Sink">
        <button
          eamxButton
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
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
