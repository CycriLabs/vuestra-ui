import { Component } from '@angular/core';
import { IsActiveMatchOptions, RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { HeadingModule } from '@vuestra/components/heading';
import { Icon } from '@vuestra/components/icon';
import { TabNavImports } from '@vuestra/components/tabs';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    Button,
    DemoComponents,
    HeadingModule,
    Icon,
    RouterLink,
    TabNavImports,
  ],
  template: `
    <demo-container>
      <demo-title>Heading Component</demo-title>
      <demo-description>
        The <code>vx-heading</code> component is the header of a page: the title
        with an optional badge and description on the left, actions on the right
        and an optional menu bar below, e.g. tabs. It sits on the page without a
        background, border or shadow.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-heading>
          <vx-heading-title>Projects</vx-heading-title>
          <vx-heading-badge>12 active</vx-heading-badge>
          <vx-heading-description>
            Projects of all organizations
          </vx-heading-description>
          <vx-heading-actions>
            <button variant="outline" vxButton>Export</button>
            <button vxButton>
              <vx-icon>add</vx-icon>
              New project
            </button>
          </vx-heading-actions>
        </vx-heading>
      </demo-section>

      <demo-section id="menubar" title="With a Menu Bar">
        <vx-heading>
          <vx-heading-title>Website relaunch</vx-heading-title>
          <vx-heading-actions>
            <button variant="outline" vxButton>Edit</button>
          </vx-heading-actions>
          <vx-heading-menubar>
            <nav aria-label="Project" vx-tab-nav-bar>
              @for (tab of tabs; track tab) {
                <a
                  routerLink="."
                  vxTabLink
                  [queryParams]="{ projectTab: tab }"
                  [routerLinkActiveOptions]="activeOptions"
                >
                  {{ tab }}
                </a>
              }
            </nav>
          </vx-heading-menubar>
        </vx-heading>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>vx-heading</code>: The header row; the default content is
            shown on the left
          </li>
          <li>
            <code>vx-heading-title</code>: The page title, rendered as
            <code>h1</code>
          </li>
          <li>
            <code>vx-heading-badge</code>: Small pill next to the title, e.g.
            the type of the shown record
          </li>
          <li>
            <code>vx-heading-description</code>: One line below the title, from
            data of the page
          </li>
          <li>
            <code>vx-heading-actions</code>: Actions on the right, aligned with
            the bottom of the title block; one primary action, the others
            outline
          </li>
          <li>
            <code>vx-heading-menubar</code>: Full-width row below, e.g. tabs;
            hidden when empty
          </li>
          <li>
            <code>HeadingModule</code>: All of the above, to import them at once
          </li>
        </ul>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            Use one <code>vx-heading-title</code> per page, as it is the page's
            <code>h1</code>.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class HeadingDocs {
  protected readonly tabs = ['Overview', 'Milestones', 'Team'];
  protected readonly activeOptions: IsActiveMatchOptions = {
    paths: 'exact',
    queryParams: 'subset',
    matrixParams: 'ignored',
    fragment: 'ignored',
  };
}
