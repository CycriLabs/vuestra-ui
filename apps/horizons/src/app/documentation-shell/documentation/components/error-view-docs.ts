import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { ErrorView } from '@vuestra/components/error';
import { ErrorService } from '@vuestra/core/common';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Button, DemoComponents, ErrorView],
  template: `
    <demo-container>
      <demo-title>Error View Component</demo-title>
      <demo-description>
        The <code>vx-error-view</code> component is the error page of an app. It
        lists the last errors the <code>ErrorService</code> caught, with their
        message, time and stack trace, so users can report them, and links back
        to the start page.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage" [width]="960">
        <button class="mb-3" variant="outline" vxButton (click)="logError()">
          Log a test error
        </button>
        <vx-error-view class="rounded-lg border" />
      </demo-section>

      <demo-section id="routes" title="Routes" [width]="960">
        <p class="mb-3 text-sm">
          <code>provideCore()</code> from
          <code>@vuestra/core/common</code> installs an error handler that logs
          uncaught errors (not HTTP errors) to the <code>ErrorService</code> and
          navigates to <code>/error</code>. Give the error page that route:
        </p>
        <docs-code-block language="ts" [code]="routesExample" />
      </demo-section>

      <api-docs>
        <p>
          <code>vx-error-view</code> has no inputs; it reads the errors from the
          <code>ErrorService</code>:
        </p>
        <ul>
          <li>
            <code>errors</code>: signal - The last 10 errors, newest first
          </li>
          <li><code>log(error)</code> - Adds an error</li>
          <li>
            <code>clearAll()</code> - Removes them, also with the
            <em>Clear All</em> button
          </li>
        </ul>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            The previous and next buttons are labelled; the texts of the page
            are English only for now.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class ErrorViewDocs {
  private readonly errorService = inject(ErrorService);

  protected readonly routesExample = `export const routes: Routes = [
  // …
  {
    path: 'error',
    loadComponent: () =>
      import('@vuestra/components/error').then(m => m.ErrorView),
  },
];`;

  protected logError() {
    try {
      throw new Error(`Test error at ${new Date().toLocaleTimeString()}`);
    } catch (error) {
      this.errorService.log(error as Error);
    }
  }
}
