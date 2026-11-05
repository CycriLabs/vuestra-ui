import { Component } from '@angular/core';
import { KbdComponent } from '@vuestra/components/kbd';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, KbdComponent],
  template: `
    <demo-container>
      <demo-title>Kbd Component</demo-title>
      <demo-description>
        The <code>vx-kbd</code> component shows a key or key combination, e.g. a
        keyboard shortcut next to an action or in a help text. It renders a
        native <code>kbd</code> element.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <p class="text-sm">
          Press <vx-kbd size="sm">Ctrl</vx-kbd> + <vx-kbd size="sm">K</vx-kbd>
          to open the search.
        </p>
      </demo-section>

      <demo-section id="sizes" title="Sizes">
        <div class="flex flex-wrap items-center gap-3">
          @for (size of sizes; track size) {
            <vx-kbd [size]="size">{{ size }}</vx-kbd>
          }
        </div>
      </demo-section>

      <demo-section id="shortcuts" title="Shortcut List">
        <dl class="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-2">
          @for (shortcut of shortcuts; track shortcut.action) {
            <dt class="flex gap-1">
              @for (key of shortcut.keys; track key) {
                <vx-kbd size="xs">{{ key }}</vx-kbd>
              }
            </dt>
            <dd class="text-sm">{{ shortcut.action }}</dd>
          }
        </dl>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>size</code>: 'xs' | 'sm' | 'md' | 'lg' - Size of the key
            (default: <code>md</code>)
          </li>
          <li>Content: the label of the key</li>
        </ul>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            Screen readers read the label as text, so write the key name, e.g.
            <code>Ctrl</code> rather than a symbol only.
          </li>
          <li>
            For a shortcut of a control, also set
            <code>aria-keyshortcuts</code> on the control itself.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class KbdDocs {
  protected readonly sizes = ['xs', 'sm', 'md', 'lg'] as const;
  protected readonly shortcuts = [
    { keys: ['Ctrl', 'K'], action: 'Open the search' },
    { keys: ['↑', '↓'], action: 'Move through the results' },
    { keys: ['↵'], action: 'Open the result' },
    { keys: ['Esc'], action: 'Close the dialog' },
  ];
}
