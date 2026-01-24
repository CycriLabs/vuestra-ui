import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import {
  SidePanel,
  SidePanelHeadless,
  SidePanelPosition,
} from '@eam-js/components/side-panel';
import { DemoComponents } from '../../../../components/demo-components';

interface SidePanelOptions {
  open: boolean;
  position: SidePanelPosition;
}

@Component({
  selector: 'dummy-side-panel-content',
  imports: [DatePipe],
  template: `
    <p>Demo Side Panel Content</p>
    <time>{{ time | date: 'long' }}</time>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DummySidePanelContent {
  protected readonly time = new Date();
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
        The <code>eamx-side-panel</code> component is used to display a side
        panel that slides in from the side of the screen.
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
        <p>Positions can be set to left, right, top, or bottom.</p>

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
    </demo-container>

    <eamx-side-panel
      [opened]="optionsModel().open"
      [position]="optionsModel().position"
    >
      <dummy-side-panel-content />
    </eamx-side-panel>

    <eamx-side-panel
      [opened]="lazyModel().open"
      [position]="lazyModel().position"
    >
      <ng-template headless>
        <dummy-side-panel-content />
      </ng-template>
    </eamx-side-panel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
