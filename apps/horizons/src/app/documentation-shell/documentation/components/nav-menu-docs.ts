import { Component } from '@angular/core';
import {
  NavigationClient,
  NavigationData,
  NavMenu,
  provideNavigation,
} from '@vuestra/components/navigation';
import { of } from 'rxjs';
import { DemoComponents } from '../../../../components/demo-components';

/** A part of the Horizons docs; the current page is selected. */
const NAVIGATION: NavigationData = {
  SideNav: [
    { title: 'Getting Started', url: 'documentation/getting-started' },
    { type: 'divider', title: 'Components', icon: 'widgets' },
    {
      title: 'Navigation',
      url: null,
      children: [
        { title: 'Breadcrumb', url: 'documentation/breadcrumb' },
        { title: 'Nav Menu', url: 'documentation/nav-menu' },
        { title: 'Tabs', url: 'documentation/tabs' },
      ],
    },
    {
      title: 'Data Input',
      url: null,
      children: [
        { title: 'Checkbox', url: 'documentation/checkbox' },
        { title: 'Select', url: 'documentation/select' },
      ],
    },
    { title: 'Hidden page', url: 'documentation/hidden', hidden: true },
  ],
};

export class DocsNavigationClient implements NavigationClient {
  fetchNavigationData() {
    // a copy, the navigation adds ids to the nodes
    return of(structuredClone(NAVIGATION));
  }
}

@Component({
  imports: [DemoComponents, NavMenu],
  template: `
    <demo-container>
      <demo-title>Nav Menu Component</demo-title>
      <demo-description>
        The <code>vx-nav-menu</code> component is the side navigation of an app:
        a tree of links with dividers and expandable groups. The group of the
        current page is expanded and the page is highlighted. The nodes come
        from a <code>NavigationClient</code>, e.g. depending on the user's
        permissions.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <nav aria-label="Demo navigation" class="w-64 rounded-lg border p-2">
          <vx-nav-menu />
        </nav>
      </demo-section>

      <demo-section id="setup" title="Setup">
        <p class="mb-3 text-sm">
          Provide the client with <code>provideNavigation</code>, e.g. in the
          app shell. It returns the nodes per view; the menu shows the
          <code>SideNav</code> view.
        </p>
        <docs-code-block language="ts" [code]="setupExample" />
      </demo-section>

      <api-docs>
        <p>
          <code>vx-nav-menu</code> has no inputs; it shows the
          <code>SideNav</code> nodes of the <code>NavigationFacade</code> and
          skeletons while they load.
        </p>
        <p class="mt-2"><code>NavigationNode</code>:</p>
        <ul>
          <li>
            <code>title</code> - Translation key or text; <code>tooltip</code> -
            Defaults to the title
          </li>
          <li>
            <code>url</code> - Without a leading slash. A group with a
            <code>url</code> is a link that also expands; with
            <code>url: null</code> it only expands.
          </li>
          <li><code>children</code> - Makes the node an expandable group</li>
          <li>
            <code>type: 'divider'</code> - A section heading with an optional
            <code>icon</code>
          </li>
          <li><code>hidden</code> - Not shown, but still matched</li>
        </ul>
        <p class="mt-2">
          The current node is the one whose <code>url</code> matches the current
          path, or its longest prefix, e.g.
          <code>projects/42/tasks</code> selects <code>projects</code>.
        </p>
        <p class="mt-2">
          <code>NavigationFacade</code> also has the <code>TopNav</code> and
          <code>HiddenNav</code> views and the current node, e.g. for a
          breadcrumb of your own.
        </p>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            Wrap the menu in a <code>nav</code> with an <code>aria-label</code>.
          </li>
          <li>
            The link of the current page has <code>aria-current="page"</code>;
            its ancestor groups are only highlighted.
          </li>
          <li>
            Groups without a <code>url</code> are buttons with
            <code>aria-expanded</code> and <code>aria-controls</code> pointing
            to their children.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  providers: [provideNavigation({ client: DocsNavigationClient })],
})
export class NavMenuDocs {
  protected readonly setupExample = `export class AppNavigationClient implements NavigationClient {
  fetchNavigationData(): Observable<NavigationData> {
    return of({
      SideNav: [
        { type: 'divider', title: 'nav.work', icon: 'work' },
        {
          title: 'nav.projects',
          url: 'projects',
          children: [{ title: 'nav.milestones', url: 'projects/milestones' }],
        },
        { title: 'nav.persons', url: 'persons' },
      ],
    });
  }
}

@Component({
  imports: [NavMenu],
  template: \`<nav aria-label="Main"><vx-nav-menu /></nav>\`,
  providers: [provideNavigation({ client: AppNavigationClient })],
})
export class AppShell {}`;
}
