import { Component } from '@angular/core';
import { IsActiveMatchOptions, RouterLink } from '@angular/router';
import { TabImports, TabNavImports } from '@vuestra/components/tabs';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    DemoComponents,
    RouterLink,
    TabImports,
    TabNavImports,
    TranslocoDatePipe,
  ],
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
              Content 1 - Loaded:
              {{
                getTimeLoaded(1)
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'medium' }
              }}
            </ng-template>
          </vx-tab>
          <vx-tab label="Second" value="second">
            <ng-template ngTabContent>
              Content 2 - Loaded:
              {{
                getTimeLoaded(2)
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'medium' }
              }}
            </ng-template>
          </vx-tab>
          <vx-tab label="Third" value="third">
            <ng-template ngTabContent>
              Content 3 - Loaded:
              {{
                getTimeLoaded(3)
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'medium' }
              }}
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

      <demo-section id="tab-nav-bar" title="Tab Nav Bar">
        <p>
          Use <code>nav[vx-tab-nav-bar]</code> with
          <code>a[vxTabLink]</code> when each tab is its own route. Render the
          content with a <code>&lt;router-outlet /&gt;</code>. The active link
          gets <code>aria-current="page"</code>.
        </p>

        <nav aria-label="Demo" vx-tab-nav-bar>
          @for (link of navLinks; track link) {
            <a
              routerLink="."
              vxTabLink
              [queryParams]="{ navTab: link }"
              [routerLinkActiveOptions]="navLinkActiveOptions"
            >
              {{ link }}
            </a>
          }
          <a disabled routerLink="." vxTabLink>Disabled</a>
        </nav>
      </demo-section>
    </demo-container>
  `,
})
export class TabsDocs {
  protected readonly navLinks = ['first', 'second', 'third'];
  protected readonly navLinkActiveOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'subset',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };
  protected readonly tabLoadTimes: Date[] = [];

  getTimeLoaded(index: number) {
    if (!this.tabLoadTimes[index]) {
      this.tabLoadTimes[index] = new Date();
    }

    return this.tabLoadTimes[index];
  }
}
