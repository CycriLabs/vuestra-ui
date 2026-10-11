import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TabImports } from '@eam-js/components/tabs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DatePipe, DemoComponents, TabImports],
  template: `
    <demo-container>
      <demo-title>Tabs Component</demo-title>
      <demo-description>
        The <code>vx-tab-group</code> component is used to create a tabbed
        interface for navigating between different views or sections of content.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-tab-group selectedTab="first">
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>
      </demo-section>

      <demo-section id="align-tabs" title="Align Tabs">
        <vx-tab-group alignTabs="start" selectedTab="first">
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>

        <vx-tab-group alignTabs="center" selectedTab="first">
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>

        <vx-tab-group alignTabs="end" selectedTab="first">
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>
      </demo-section>

      <demo-section id="stretch-tabs" title="Stretch Tabs">
        <vx-tab-group selectedTab="first" stretchTabs>
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>
      </demo-section>

      <demo-section id="manual-activation" title="Manual Activation">
        <vx-tab-group selectedTab="first" selectionMode="explicit">
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>
      </demo-section>

      <demo-section id="vertical-tabs" title="Vertical Tabs">
        <vx-tab-group orientation="vertical" selectedTab="first">
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>
      </demo-section>

      <demo-section id="lazy-rendering" title="Lazy Rendering">
        <h2>Not working yet</h2>

        <vx-tab-group selectedTab="first">
          <vx-tab label="First" value="first">
            <ng-template ngTabContent>
              Content 1 - Loaded: {{ getTimeLoaded(1) | date: 'medium' }}
            </ng-template>
          </vx-tab>
          <vx-tab label="Second" value="second">
            <ng-template ngTabContent>
              Content 2 - Loaded: {{ getTimeLoaded(2) | date: 'medium' }}
            </ng-template>
          </vx-tab>
          <vx-tab label="Third" value="third">
            <ng-template ngTabContent>
              Content 3 - Loaded: {{ getTimeLoaded(3) | date: 'medium' }}
            </ng-template>
          </vx-tab>
        </vx-tab-group>
      </demo-section>

      <demo-section id="disabled-tabs" title="Disabled Tabs">
        <vx-tab-group selectedTab="first" selectionMode="explicit">
          <vx-tab label="First" value="first"> Content 1 </vx-tab>
          <vx-tab label="Second" value="second"> Content 2 </vx-tab>
          <vx-tab disabled label="Third" value="third"> Content 3 </vx-tab>
        </vx-tab-group>
      </demo-section>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TabsDocs {
  protected readonly tabLoadTimes: Date[] = [];

  getTimeLoaded(index: number) {
    if (!this.tabLoadTimes[index]) {
      this.tabLoadTimes[index] = new Date();
    }

    return this.tabLoadTimes[index];
  }
}
