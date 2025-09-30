import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
} from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'api-docs',
  imports: [RouterLink],
  template: `
    <h3 class="demo-section-title">
      API Documentation
      <a
        class="cursor-pointer"
        fragment="api-reference"
        id="api-reference"
        routerLink="."
      >
        #
      </a>
    </h3>

    <div class="api-docs">
      <ng-content />
    </div>
  `,
  styles: [
    `
      .api-docs {
        background-color: #f8fafc;
        padding: 16px;
        border-radius: 6px;
        border-left: 4px solid #3b82f6;
      }

      .api-docs ul {
        margin: 8px 0;
        padding-left: 20px;
      }

      .api-docs li {
        margin-bottom: 4px;
      }

      .api-docs code {
        background-color: #e5e7eb;
        padding: 2px 4px;
        border-radius: 3px;
        font-family: 'Courier New', monospace;
        font-size: 13px;
      }

      .api-docs pre {
        background-color: #1f2937;
        color: #f9fafb;
        padding: 12px;
        border-radius: 6px;
        overflow-x: auto;
        margin: 12px 0;
      }

      .api-docs pre code {
        background-color: transparent;
        padding: 0;
        color: inherit;
      }
    `,
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ApiDocs {}
