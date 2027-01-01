import { Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  SidePanel,
  SidePanelHeadless,
  SidePanelPosition,
} from '@vuestra/components/side-panel';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { DemoComponents } from '../../../../components/demo-components';

interface SidePanelOptions {
  open: boolean;
  position: SidePanelPosition;
}

@Component({
  selector: 'dummy-side-panel-content',
  imports: [TranslocoDatePipe],
  template: `
    <p>Demo Side Panel Content</p>
    <time>{{
      time | translocoDate: { dateStyle: 'long', timeStyle: 'long' }
    }}</time>
    @for (paragraph of paragraphs; track paragraph) {
      <p>
        Paragraph {{ paragraph }}: the content is longer than the panel, so it
        scrolls while the resizer stays at its edge.
      </p>
    }
    <p>End of the content</p>
  `,
  host: { class: 'flex flex-col gap-4 p-4' },
})
export class DummySidePanelContent {
  protected readonly time = new Date();
  protected readonly paragraphs = Array.from({ length: 20 }, (_, i) => i + 1);
}

@Component({
  imports: [
    FormField,
    DemoComponents,
    SidePanel,
    SidePanelHeadless,
    DummySidePanelContent,
  ],
  template: `
    <demo-container>
      <demo-title>Side Panel Component</demo-title>
      <demo-description>
        The <code>vx-side-panel</code> component is used to display a side panel
        that slides in from the side of the screen.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <p>Toggle the checkbox to open and close the side panel.</p>

        <ng-template demo-controls>
          <label>
            <input type="checkbox" [formField]="options.open" />
            Open Side Panel
          </label>
        </ng-template>
      </demo-section>

      <demo-section id="position" title="Position">
        <p>
          Positions can be set to left, right, top, or bottom. The resizer is at
          the edge facing the page and stays there while the content scrolls.
        </p>

        <ng-template demo-controls>
          <form>
            <label>
              <input type="checkbox" [formField]="options.open" />
              Open Side Panel
            </label>

            <label>
              Type:
              <select [formField]="options.position">
                <option value="left">Left</option>
                <option value="top">Top</option>
                <option value="right">Right</option>
                <option value="bottom">Bottom</option>
              </select>
            </label>
          </form>
        </ng-template>
      </demo-section>

      <demo-section id="headless-template" title="Headless Template">
        <p>Toggle the checkbox to open and close the side panel.</p>

        <ng-template demo-controls>
          <label>
            <input type="checkbox" [formField]="lazyOptions.open" />
            Open Side Panel
          </label>
        </ng-template>
      </demo-section>

      <demo-section id="docked" title="Docked">
        <p>
          With <code>docked</code>, the panel takes its own space beside the
          content of a flex row instead of sliding over it.
        </p>

        <div class="flex h-64 gap-4">
          <p class="min-w-0 flex-1">The content stays usable.</p>
          <vx-side-panel docked opened position="right">
            <dummy-side-panel-content />
          </vx-side-panel>
        </div>
      </demo-section>
    </demo-container>

    <vx-side-panel
      [opened]="optionsModel().open"
      [position]="optionsModel().position"
    >
      <dummy-side-panel-content />
    </vx-side-panel>

    <vx-side-panel
      [opened]="lazyModel().open"
      [position]="lazyModel().position"
    >
      <ng-template vxHeadless>
        <dummy-side-panel-content />
      </ng-template>
    </vx-side-panel>
  `,
})
export class SidePanelDocs {
  readonly optionsModel = signal<SidePanelOptions>({
    open: false,
    position: 'left',
  });
  readonly options = form(this.optionsModel);

  readonly lazyModel = signal<SidePanelOptions>({
    open: false,
    position: 'left',
  });
  readonly lazyOptions = form(this.lazyModel);
}
