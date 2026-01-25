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
        The <code>eamx-tab-group</code> component is used to create a tabbed
        interface for navigating between different views or sections of content.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-tab-group selectedTab="first">
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>
      </demo-section>

      <demo-section id="align-tabs" title="Align Tabs">
        <eamx-tab-group alignTabs="start" selectedTab="first">
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>

        <eamx-tab-group alignTabs="center" selectedTab="first">
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>

        <eamx-tab-group alignTabs="end" selectedTab="first">
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>
      </demo-section>

      <demo-section id="stretch-tabs" title="Stretch Tabs">
        <eamx-tab-group selectedTab="first" stretchTabs>
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>
      </demo-section>

      <demo-section id="manual-activation" title="Manual Activation">
        <eamx-tab-group selectedTab="first" selectionMode="explicit">
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>
      </demo-section>

      <demo-section id="vertical-tabs" title="Vertical Tabs">
        <eamx-tab-group orientation="vertical" selectedTab="first">
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>
      </demo-section>

      <demo-section id="lazy-rendering" title="Lazy Rendering">
        <h2>Not working yet</h2>

        <eamx-tab-group selectedTab="first">
          <eamx-tab label="First" value="first">
            <ng-template ngTabContent>
              Content 1 - Loaded: {{ getTimeLoaded(1) | date: 'medium' }}
            </ng-template>
          </eamx-tab>
          <eamx-tab label="Second" value="second">
            <ng-template ngTabContent>
              Content 2 - Loaded: {{ getTimeLoaded(2) | date: 'medium' }}
            </ng-template>
          </eamx-tab>
          <eamx-tab label="Third" value="third">
            <ng-template ngTabContent>
              Content 3 - Loaded: {{ getTimeLoaded(3) | date: 'medium' }}
            </ng-template>
          </eamx-tab>
        </eamx-tab-group>
      </demo-section>

      <demo-section id="disabled-tabs" title="Disabled Tabs">
        <eamx-tab-group selectedTab="first" selectionMode="explicit">
          <eamx-tab label="First" value="first"> Content 1 </eamx-tab>
          <eamx-tab label="Second" value="second"> Content 2 </eamx-tab>
          <eamx-tab disabled label="Third" value="third"> Content 3 </eamx-tab>
        </eamx-tab-group>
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
