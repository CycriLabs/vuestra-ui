import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Button, type ButtonVariants } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { map } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [ReactiveFormsModule, Button, Icon, DemoComponents],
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

      <demo-section id="kitchen-sink" title="Kitchen Sink">
        <button
          eamxButton
          [disabled]="disabled()"
          [size]="size()"
          [variant]="variant()"
        >
          Default
        </button>

        <ng-template demo-controls>
          <form [formGroup]="options">
            <label>
              Variant:
              <select formControlName="variant">
                <option value="default">Default</option>
                <option value="destructive">Destructive</option>
                <option value="secondary">Secondary</option>
                <option value="outline">Outline</option>
                <option value="link">Link</option>
              </select>
            </label>

            <label>
              Size:
              <select formControlName="size">
                <option value="sm">Small</option>
                <option value="default">Default</option>
                <option value="lg">Large</option>
              </select>
            </label>

            <label>
              Disabled:
              <input formControlName="disabled" type="checkbox" />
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
  private readonly variantControl = new FormControl<ButtonVariants['variant']>(
    'default'
  );
  private readonly sizeControl = new FormControl<ButtonVariants['size']>(
    'default'
  );
  private readonly disabledControl = new FormControl(false);

  protected readonly options = inject(FormBuilder).group({
    variant: this.variantControl,
    size: this.sizeControl,
    disabled: this.disabledControl,
  });

  protected readonly variant = toSignal(
    this.variantControl.valueChanges.pipe(map(v => v ?? 'default')),
    { initialValue: 'default' }
  );
  protected readonly size = toSignal(
    this.sizeControl.valueChanges.pipe(map(v => v || 'default')),
    { initialValue: 'default' }
  );
  protected readonly disabled = toSignal(
    this.disabledControl.valueChanges.pipe(map(v => v || false)),
    { initialValue: false }
  );
}
