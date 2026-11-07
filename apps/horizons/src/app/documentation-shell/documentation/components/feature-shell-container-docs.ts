import { Component, signal } from '@angular/core';
import { IsActiveMatchOptions, RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import {
  FeatureShellContainer,
  FeatureShellSlotImports,
} from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { ListImports } from '@vuestra/components/list';
import { Switch } from '@vuestra/components/switch';
import { TabNavImports } from '@vuestra/components/tabs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    Button,
    DemoComponents,
    FeatureShellContainer,
    FeatureShellSlotImports,
    Icon,
    ListImports,
    RouterLink,
    Switch,
    TabNavImports,
  ],
  template: `
    <demo-container>
      <demo-title>Feature Shell Container Component</demo-title>
      <demo-description>
        The <code>vx-feature-shell-container</code> component is the layout of a
        feature, e.g. projects: a <code>vx-heading</code> with the title, an
        optional badge and description and actions, an optional menu bar and
        sidebar, and the routed page below. The breadcrumb is part of the app's
        top bar. The shell and its pages fill these slots with structural
        directives such as <code>*vxShellActions</code>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        <label class="mb-3 flex items-center gap-2 text-sm" for="shell-sidebar">
          <vx-switch id="shell-sidebar" [(checked)]="showSidebar" />
          Register a sidebar
        </label>

        <vx-feature-shell-container class="h-72 rounded-lg border">
          <span *vxShellTitle>Website relaunch</span>

          <ng-container *vxShellActions>
            <button variant="outline" vxButton>Edit</button>
            <button vxButton>
              <vx-icon>add</vx-icon>
              New task
            </button>
          </ng-container>

          <nav *vxShellMenubar aria-label="Project" vx-tab-nav-bar>
            @for (tab of tabs; track tab) {
              <a
                routerLink="."
                vxTabLink
                [queryParams]="{ shellTab: tab }"
                [routerLinkActiveOptions]="activeOptions"
              >
                {{ tab }}
              </a>
            }
          </nav>

          @if (showSidebar()) {
            <vx-list *vxShellSidebar>
              <vx-list-subheader label="Filters" />
              <vx-list-item>
                <vx-icon>person</vx-icon>
                Assigned to me
              </vx-list-item>
              <vx-list-item>
                <vx-icon>schedule</vx-icon>
                Due this week
              </vx-list-item>
            </vx-list>
          }
        </vx-feature-shell-container>
        <p class="text-muted-foreground mt-2 text-sm">
          The routed page is rendered in the empty area.
        </p>
      </demo-section>

      <demo-section id="routes" title="With Routes" [width]="960">
        <p class="mb-3 text-sm">
          Usually the shell is the component of the feature's parent route and
          its pages register their own slots. A page's slot replaces the shell's
          while the page is open.
        </p>
        <docs-code-block language="ts" [code]="routesExample" />
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>fallbackTitle</code>: string - Translation key of the title
            for routes without a <code>title</code>
          </li>
        </ul>
        <p class="mt-2">Slots, from <code>FeatureShellSlotImports</code>:</p>
        <ul>
          <li>
            <code>*vxShellTitle</code> - The title, inside the <code>h1</code>;
            without it, the route title is shown
          </li>
          <li><code>*vxShellBadge</code> - A small pill next to the title</li>
          <li><code>*vxShellDescription</code> - One line below the title</li>
          <li>
            <code>*vxShellActions</code> - Actions on the right of the heading
          </li>
          <li>
            <code>*vxShellMenubar</code> - Full-width row below the heading,
            e.g. a tab nav bar
          </li>
          <li>
            <code>*vxShellSidebar</code> - A sidebar on the left; only shown
            while one is registered
          </li>
        </ul>
        <p class="mt-2">
          The slot directives register their template with the
          <code>FeatureShellSlots</code> of the nearest shell, from content
          projected into it or from routed pages. The latest registration of a
          slot wins and is removed when its view is destroyed. Outside of a
          shell, e.g. in component tests, they render nothing.
        </p>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            The title is the page's <code>h1</code>, so pages shouldn't add
            another one.
          </li>
          <li>
            Give the menu bar and the sidebar a <code>nav</code> with an
            <code>aria-label</code> when they navigate.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class FeatureShellContainerDocs {
  protected readonly showSidebar = signal(true);
  protected readonly tabs = ['Overview', 'Tasks', 'Team'];
  protected readonly activeOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'subset',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };

  protected readonly routesExample = `// the parent route of the feature
{
  path: 'projects/:id',
  title: 'projects.title',
  component: ProjectShell, // <vx-feature-shell-container />
  children: [
    { path: '', title: 'projects.overview', component: ProjectOverview },
    { path: 'tasks', title: 'projects.tasks', component: ProjectTasks },
  ],
}

// a page adds its own actions to the heading
@Component({
  imports: [FeatureShellSlotImports, Button],
  template: \`
    <ng-container *vxShellActions>
      <button vxButton (click)="create()">New task</button>
    </ng-container>
    …
  \`,
})
export class ProjectTasks {}`;
}
