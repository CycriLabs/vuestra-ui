import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ROUTE_TITLE } from '@eam-js/core/common';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { BreadcrumbComponent } from '../breadcrumb';
import { HeadingModule } from '../heading';

@Component({
  selector: 'eamx-feature-shell-container',
  imports: [RouterOutlet, TranslocoPipe, BreadcrumbComponent, HeadingModule],
  template: `
    <eamx-heading>
      <eamx-heading-title [attr.id]="titleId()">
        @if (!titleId()) {
          {{ title() || fallbackTitle() | transloco }}
        }
      </eamx-heading-title>
      <eamx-breadcrumb />

      @if (actionsId()) {
        <eamx-heading-actions [attr.id]="actionsId()" />
      } @else {
        <eamx-heading-actions>
          <ng-content select="[slot=actions]" />
        </eamx-heading-actions>
      }
    </eamx-heading>

    <div
      class="layout-wrapper layout-static overflow-auto"
      [class.layout-static-inactive]="!hasSidebar()"
    >
      @if (hasSidebar()) {
        <div class="layout-sidebar p-3">
          <ng-content select="[slot=sidebar]" />
        </div>
      }

      <div class="layout-main-container p-3">
        <div class="layout-main">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .layout-main-container {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        overflow: auto;
      }

      .layout-main {
        flex: 1 1 auto;
      }

      .layout-sidebar {
        bottom: 0;
        overflow: auto;
        position: absolute;
        top: 85px;
        width: 300px;
      }

      .layout-wrapper {
        height: calc(100vh - 148px);

        &.layout-static {
          .layout-main-container {
            margin-left: 300px;
          }

          &.layout-static-inactive {
            .layout-sidebar {
              transform: translateX(-100%);
              left: 0;
            }

            .layout-main-container {
              margin-left: 0;
              padding-left: 2rem;
            }
          }
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureShellContainer {
  protected readonly title = inject(ROUTE_TITLE);

  readonly hasSidebar = input<boolean>(true);
  readonly fallbackTitle = input<string>('');
  readonly actionsId = input<string>('');
  readonly titleId = input<string>('');
}
