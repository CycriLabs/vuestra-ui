import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Label } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Input, Label],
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputDocs {}
