import { Component } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Label } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Button, DemoComponents, Input, Label],
  template: `
    <demo-container>
      <demo-title>Input Component</demo-title>
      <demo-description>
        The <code>vxInput</code> directive is used to style native input
        elements with various variants and sizes to fit the needs of your
        application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <form>
          <input id="email" placeholder="Email" type="email" vxInput />
        </form>
      </demo-section>

      <demo-section id="sizes-usage" title="Sizes">
        <p class="text-muted-foreground mb-4 text-sm">
          <code>size</code> is <code>sm</code>, <code>default</code> or
          <code>lg</code> and matches the height of a button with the same size.
        </p>
        <div class="grid gap-3">
          @for (size of sizes; track size) {
            <div class="flex items-center gap-2">
              <input
                class="w-60"
                placeholder="Email"
                type="email"
                vxInput
                [size]="size"
              />
              <button type="button" variant="outline" vxButton [size]="size">
                {{ size }}
              </button>
            </div>
          }
        </div>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Usage">
        <form>
          <input
            disabled
            id="email-disabled"
            placeholder="Email"
            type="email"
            vxInput
          />
        </form>
      </demo-section>

      <demo-section id="with-label-usage" title="With Label Usage">
        <form>
          <div class="grid w-full max-w-sm items-center gap-3">
            <label for="email-label" vxLabel> Email </label>
            <input id="email-label" placeholder="Email" type="email" vxInput />
          </div>
        </form>
      </demo-section>
    </demo-container>
  `,
})
export class InputDocs {
  protected readonly sizes = ['sm', 'default', 'lg'] as const;
}
