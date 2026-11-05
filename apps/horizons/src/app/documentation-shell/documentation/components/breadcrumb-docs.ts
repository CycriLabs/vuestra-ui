import { Component } from '@angular/core';
import { BreadcrumbComponent } from '@vuestra/components/breadcrumb';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [BreadcrumbComponent, DemoComponents],
  template: `
    <demo-container>
      <demo-title>Breadcrumb Component</demo-title>
      <demo-description>
        The <code>vx-breadcrumb</code> component shows the path to the current
        page as links. It builds the path from the router: every active route
        with a <code>title</code> adds an entry, and the last entry is the
        current page.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <p class="mb-2 text-sm">The breadcrumb of this page:</p>
        <nav aria-label="Breadcrumb">
          <vx-breadcrumb rootLabel="Home" />
        </nav>
      </demo-section>

      <demo-section id="routes" title="Routes">
        <p class="mb-2 text-sm">
          Give each level a <code>title</code>. Routes without a title, e.g.
          shells, are skipped. Route parameters in the path are replaced with
          their values.
        </p>
        <docs-code-block language="ts" [code]="routesExample" />
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>rootLabel</code>: string - Label of the first entry, which
            links to the root (default: <code>home</code>)
          </li>
        </ul>
        <p class="mt-2">
          The labels are translation keys: the root label and the route titles
          go through Transloco, and a missing key shows the key itself.
        </p>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            Wrap the breadcrumb in
            <code>&lt;nav aria-label="Breadcrumb"&gt;</code>, so it is a
            landmark that screen readers can jump to.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class BreadcrumbDocs {
  protected readonly routesExample = `export const routes: Routes = [
  {
    path: 'projects',
    title: 'projects.title',
    children: [
      { path: '', component: ProjectList },
      // :id is replaced with the id of the open project
      { path: ':id', title: 'projects.details', component: ProjectDetails },
    ],
  },
];`;
}
