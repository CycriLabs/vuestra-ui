import { Component, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Tooltip } from '@vuestra/components/tooltip';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Button, Icon, Tooltip],
  template: `
    <demo-container>
      <demo-title>Tooltip Directive</demo-title>
      <demo-description>
        The <code>vxTooltip</code> directive shows a short label when the host
        element is hovered or focused via keyboard. It flips to the opposite
        side if there is not enough space and can be dismissed with
        <kbd>Esc</kbd>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <button variant="outline" vxButton vxTooltip="Add to library">
          Hover me
        </button>
      </demo-section>

      <demo-section id="sides" title="Sides">
        <div class="flex flex-wrap gap-2">
          <button
            variant="outline"
            vxButton
            vxTooltip="Tooltip on top"
            vxTooltipSide="top"
          >
            Top
          </button>
          <button
            variant="outline"
            vxButton
            vxTooltip="Tooltip on the right"
            vxTooltipSide="right"
          >
            Right
          </button>
          <button
            variant="outline"
            vxButton
            vxTooltip="Tooltip on the bottom"
            vxTooltipSide="bottom"
          >
            Bottom
          </button>
          <button
            variant="outline"
            vxButton
            vxTooltip="Tooltip on the left"
            vxTooltipSide="left"
          >
            Left
          </button>
        </div>
      </demo-section>

      <demo-section id="icon-button" title="Icon Button">
        <button
          aria-label="Delete"
          size="icon"
          variant="outline"
          vxButton
          vxTooltip="Delete"
        >
          <vx-icon>delete</vx-icon>
        </button>
      </demo-section>

      <demo-section id="delays" title="Delays">
        <button
          variant="outline"
          vxButton
          vxTooltip="Shown after 1s, hidden after 500ms"
          [vxTooltipHideDelay]="500"
          [vxTooltipShowDelay]="1000"
        >
          Slow tooltip
        </button>
      </demo-section>

      <demo-section id="template" title="Template Content">
        <button
          variant="outline"
          vxButton
          vxTooltipContext="Ctrl + S"
          [vxTooltip]="shortcutTooltip"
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
            #tooltip="vxTooltip"
            variant="outline"
            vxButton
            vxTooltip="Toggled programmatically"
            [vxTooltipDisabled]="disabled()"
          >
            Target
          </button>
          <button variant="secondary" vxButton (click)="tooltip.toggle()">
            Toggle
          </button>
          <button variant="secondary" vxButton (click)="toggleDisabled()">
            {{ disabled() ? 'Enable' : 'Disable' }}
          </button>
        </div>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>vxTooltip</code>: string | TemplateRef - Content of the
            tooltip. Empty values disable the tooltip.
          </li>
          <li>
            <code>vxTooltipSide</code>: 'top' | 'right' | 'bottom' | 'left' -
            Preferred side (default 'top')
          </li>
          <li>
            <code>vxTooltipShowDelay</code> / <code>vxTooltipHideDelay</code>:
            number - Delays in ms (default 200 / 0)
          </li>
          <li>
            <code>vxTooltipOffset</code>: number - Distance to the trigger in px
            (default 8)
          </li>
          <li>
            <code>vxTooltipDisabled</code>: boolean - Disables the tooltip
          </li>
          <li>
            <code>vxTooltipPanelClass</code>: ClassValue - Additional classes
            for the tooltip panel
          </li>
          <li>
            <code>vxTooltipContext</code>: unknown - Passed as
            <code>$implicit</code> to template content
          </li>
          <li>
            <code>exportAs="vxTooltip"</code> - <code>show()</code>,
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
