import { Tab, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { Platform } from '@angular/cdk/platform';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import { UITab } from './tab';
import { UITabBody } from './tab-body';

@Component({
  selector: 'eamx-tab-group',
  imports: [Tabs, TabList, Tab, TabPanel, UITabBody],
  template: `
    <!--
  We need to project the content somewhere to avoid hydration errors. Some observations:
  1. This is only necessary on the server.
  2. We get a hydration error if there aren't any nodes after the 'ng-content'.
  3. We get a hydration error if 'ng-content' is wrapped in another element.
-->
    @if (isServer) {
      <ng-content />
    }

    <div
      class="flex gap-2 overflow-hidden aria-[orientation='horizontal']:flex-col aria-[orientation='vertical']:flex-row"
      ngTabs
      [attr.aria-orientation]="orientation()"
    >
      <ul
        class="text-muted-foreground bg-muted flex w-fit items-center rounded-lg p-0.75 aria-[orientation='horizontal']:flex-row aria-[orientation='vertical']:flex-col"
        ngTabList
        [class]="{
          'self-start': alignTabs() === 'start',
          'self-center': alignTabs() === 'center',
          'self-end': alignTabs() === 'end',
          'w-full': stretchTabs(),
        }"
        [orientation]="orientation()"
        [selectionMode]="selectionMode()"
        [(selectedTab)]="selectedTab"
      >
        @for (tab of tabs(); track $index) {
          <li
            class="text-foreground/60 hover:text-foreground aria-selected:text-foreground aria-selected:border-input focus-visible:outline-ring aria-selected:bg-background flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap focus-visible:rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-4 aria-disabled:pointer-events-none aria-disabled:opacity-50"
            ngTab
            [class]="{
              'flex-1': stretchTabs(),
            }"
            [disabled]="tab.disabled()"
            [value]="tab.value()"
          >
            {{ tab.label() }}
          </li>
        }
      </ul>

      <div>
        @for (tab of tabs(); track $index) {
          <section
            class="focus-visible:outline-ring grid min-h-25 flex-1 place-items-center p-4 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-4"
            ngTabPanel
            [hidden]="selectedTab() !== tab.value() ? true : null"
            [value]="tab.value()"
          >
            <eamx-tab-body [content]="tab.content!" />
          </section>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UITabGroup {
  readonly alignTabs = input<'start' | 'center' | 'end'>('start');
  readonly orientation = input<'vertical' | 'horizontal'>('horizontal');
  readonly stretchTabs = input(false, { transform: booleanAttribute });
  readonly selectionMode = input<'follow' | 'explicit'>('follow');
  readonly selectedTab = model<string>();

  /** Whether the tab group is rendered on the server. */
  protected readonly isServer = !inject(Platform).isBrowser;

  readonly tabs = contentChildren(UITab, { descendants: true });
}
