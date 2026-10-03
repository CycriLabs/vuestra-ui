import { Component } from '@angular/core';
import { IsActiveMatchOptions, RouterLink } from '@angular/router';
import { TabImports, TabNavImports } from '@eam-js/components/tabs';
import { TranslocoDatePipe } from '@eam-js/core/l10n';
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
              Content 1 - Loaded:
              {{
                getTimeLoaded(1)
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'medium' }
              }}
            </ng-template>
          </eamx-tab>
          <eamx-tab label="Second" value="second">
            <ng-template ngTabContent>
              Content 2 - Loaded:
              {{
                getTimeLoaded(2)
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'medium' }
              }}
            </ng-template>
          </eamx-tab>
          <eamx-tab label="Third" value="third">
            <ng-template ngTabContent>
              Content 3 - Loaded:
              {{
                getTimeLoaded(3)
                  | translocoDate: { dateStyle: 'medium', timeStyle: 'medium' }
              }}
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

      <demo-section id="tab-nav-bar" title="Tab Nav Bar">
        <p>
          Use <code>nav[eamx-tab-nav-bar]</code> with
          <code>a[eamxTabLink]</code> when each tab is its own route. Render the
          content with a <code>&lt;router-outlet /&gt;</code>. The active link
          gets <code>aria-current="page"</code>.
        </p>

        <nav aria-label="Demo" eamx-tab-nav-bar>
          @for (link of navLinks; track link) {
            <a
              eamxTabLink
              routerLink="."
              [queryParams]="{ navTab: link }"
              [routerLinkActiveOptions]="navLinkActiveOptions"
            >
              {{ link }}
            </a>
          }
          <a disabled eamxTabLink routerLink=".">Disabled</a>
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
