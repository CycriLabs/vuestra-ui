import { Tab, TabList, TabPanel, Tabs } from '@angular/aria/tabs';
import { Platform } from '@angular/cdk/platform';
import {
  booleanAttribute,
  Component,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import { UITab } from './tab';
import { UITabBody } from './tab-body';

@Component({
  selector: 'vx-tab-group',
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
      class="flex h-full gap-2 overflow-hidden aria-[orientation='horizontal']:flex-col aria-[orientation='vertical']:flex-row"
      ngTabs
      [attr.aria-orientation]="orientation()"
    >
      <ul
        class="text-muted-foreground flex w-fit items-center rounded-(--tabs-radius) bg-(--tabs-background) p-(--tabs-padding) aria-[orientation='horizontal']:flex-row aria-[orientation='vertical']:flex-col"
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
            class="text-foreground/60 hover:text-foreground aria-selected:text-foreground focus-visible:outline-ring flex cursor-pointer items-center justify-center gap-1.5 rounded-(--tabs-tab-radius) border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap focus-visible:rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-4 aria-disabled:pointer-events-none aria-disabled:opacity-50 aria-selected:border-(--tabs-active-border) aria-selected:bg-(--tabs-active-background) aria-selected:shadow-(--tabs-active-shadow)"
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

      @for (tab of tabs(); track $index) {
        <section
          class="focus-visible:outline-ring min-h-25 grow focus-visible:rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-4"
          ngTabPanel
          [hidden]="selectedTab() !== tab.value() ? true : null"
          [value]="tab.value()"
        >
          <vx-tab-body [content]="tab.content!" />
        </section>
      }
    </div>
  `,
  // carries the component tokens for the tab list
  host: { class: 'vx-tabs' },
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
