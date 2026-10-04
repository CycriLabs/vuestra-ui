import { Component, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { Tooltip } from '@eam-js/components/tooltip';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Button, Icon, Tooltip],
  template: `
    <demo-container>
      <demo-title>Tooltip Directive</demo-title>
      <demo-description>
        The <code>eamxTooltip</code> directive shows a short label when the host
        element is hovered or focused via keyboard. It flips to the opposite
        side if there is not enough space and can be dismissed with
        <kbd>Esc</kbd>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <button eamxButton eamxTooltip="Add to library" variant="outline">
          Hover me
        </button>
      </demo-section>

      <demo-section id="sides" title="Sides">
        <div class="flex flex-wrap gap-2">
          <button
            eamxButton
            eamxTooltip="Tooltip on top"
            eamxTooltipSide="top"
            variant="outline"
          >
            Top
          </button>
          <button
            eamxButton
            eamxTooltip="Tooltip on the right"
            eamxTooltipSide="right"
            variant="outline"
          >
            Right
          </button>
          <button
            eamxButton
            eamxTooltip="Tooltip on the bottom"
            eamxTooltipSide="bottom"
            variant="outline"
          >
            Bottom
          </button>
          <button
            eamxButton
            eamxTooltip="Tooltip on the left"
            eamxTooltipSide="left"
            variant="outline"
          >
            Left
          </button>
        </div>
      </demo-section>

      <demo-section id="icon-button" title="Icon Button">
        <button
          aria-label="Delete"
          eamxButton
          eamxTooltip="Delete"
          size="icon"
          variant="outline"
        >
          <eamx-icon>delete</eamx-icon>
        </button>
      </demo-section>

      <demo-section id="delays" title="Delays">
        <button
          eamxButton
          eamxTooltip="Shown after 1s, hidden after 500ms"
          variant="outline"
          [eamxTooltipHideDelay]="500"
          [eamxTooltipShowDelay]="1000"
        >
          Slow tooltip
        </button>
      </demo-section>

      <demo-section id="template" title="Template Content">
        <button
          eamxButton
          eamxTooltipContext="Ctrl + S"
          variant="outline"
          [eamxTooltip]="shortcutTooltip"
        >
          Save
        </button>

        <ng-template #shortcutTooltip let-shortcut>
          <span class="flex items-center gap-2">
            Save changes
            <kbd class="bg-background/20 rounded px-1 font-sans">
              {{ shortcut }}
            </kbd>
          </span>
        </ng-template>
      </demo-section>

      <demo-section id="disabled" title="Disabled & Programmatic">
        <div class="flex flex-wrap gap-2">
          <button
            #tooltip="eamxTooltip"
            eamxButton
            eamxTooltip="Toggled programmatically"
            variant="outline"
            [eamxTooltipDisabled]="disabled()"
          >
            Target
          </button>
          <button eamxButton variant="secondary" (click)="tooltip.toggle()">
            Toggle
          </button>
          <button eamxButton variant="secondary" (click)="toggleDisabled()">
            {{ disabled() ? 'Enable' : 'Disable' }}
          </button>
        </div>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>eamxTooltip</code>: string | TemplateRef - Content of the
            tooltip. Empty values disable the tooltip.
          </li>
          <li>
            <code>eamxTooltipSide</code>: 'top' | 'right' | 'bottom' | 'left' -
            Preferred side (default 'top')
          </li>
          <li>
            <code>eamxTooltipShowDelay</code> /
            <code>eamxTooltipHideDelay</code>: number - Delays in ms (default
            200 / 0)
          </li>
          <li>
            <code>eamxTooltipOffset</code>: number - Distance to the trigger in
            px (default 8)
          </li>
          <li>
            <code>eamxTooltipDisabled</code>: boolean - Disables the tooltip
          </li>
          <li>
            <code>eamxTooltipPanelClass</code>: ClassValue - Additional classes
            for the tooltip panel
          </li>
          <li>
            <code>eamxTooltipContext</code>: unknown - Passed as
            <code>$implicit</code> to template content
          </li>
          <li>
            <code>exportAs="eamxTooltip"</code> - <code>show()</code>,
            <code>hide()</code>, <code>toggle()</code>, <code>isOpen()</code>
          </li>
          <li>
            Use <code>provideTooltipConfig()</code> to change the defaults
            app-wide.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class TooltipDocs {
  readonly disabled = signal(false);

  toggleDisabled() {
    this.disabled.update(disabled => !disabled);
  }
}
