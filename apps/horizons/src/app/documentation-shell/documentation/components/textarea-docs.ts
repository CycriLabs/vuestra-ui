import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Label } from '@eam-js/components/form-field';
import { Textarea } from '@eam-js/components/textarea';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Textarea, Label],
  template: `
    <demo-container>
      <demo-title>Textarea Component</demo-title>
      <demo-description>
        The <code>vxTextarea</code> directive is used to style native textarea
        elements with various variants to fit the needs of your application.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <form>
          <textarea
            class="w-80"
            placeholder="Type your message here."
            vxTextarea
          ></textarea>
        </form>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Usage">
        <form>
          <textarea
            class="w-80"
            disabled
            placeholder="Type your message here."
            vxTextarea
          ></textarea>
        </form>
      </demo-section>

      <demo-section id="with-label-usage" title="With Label Usage">
        <form>
          <div class="grid w-full max-w-sm items-center gap-3">
            <label for="message" vxLabel>Your message</label>
            <textarea
              class="w-80"
              id="message"
              placeholder="Type your message here."
              vxTextarea
            ></textarea>
          </div>
        </form>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaDocs {}
