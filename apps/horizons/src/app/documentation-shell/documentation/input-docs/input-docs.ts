import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Input } from '@eam-js/components/input';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Input],
  template: `
    <demo-container>
      <demo-title>Input Component</demo-title>
      <demo-description>
        The <code>eamxInput</code> directive is used to style native input
        elements with various variants and sizes to fit the needs of your
        application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <form>
          <input eamxInput id="email" placeholder="Email" type="email" />
        </form>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Usage">
        <form>
          <input
            disabled
            eamxInput
            id="email-disabled"
            placeholder="Email"
            type="email"
          />
        </form>
      </demo-section>

      <demo-section id="with-label-usage" title="With Label Usage">
        <form>
          <div class="grid w-full max-w-sm items-center gap-3">
            <label
              class="text-sm leading-none font-medium select-none"
              for="email-label"
            >
              Email
            </label>
            <input
              eamxInput
              id="email-label"
              placeholder="Email"
              type="email"
            />
          </div>
        </form>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputDocs {}
