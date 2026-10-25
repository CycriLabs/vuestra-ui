import { booleanAttribute, Component, inject, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ROUTE_TITLE } from '@eam-js/core/common';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { BreadcrumbComponent } from '../breadcrumb';
import { HeadingModule } from '../heading';

@Component({
  selector: 'vx-feature-shell-container',
  imports: [RouterOutlet, TranslocoPipe, BreadcrumbComponent, HeadingModule],
  template: `
    <vx-heading>
      @if (titleId()) {
        <!-- the portal brings its own <h1> -->
        <div class="vx-heading-title" [attr.id]="titleId()"></div>
      } @else {
        <vx-heading-title>
          {{ title() || fallbackTitle() | transloco }}
        </vx-heading-title>
      }
      <vx-breadcrumb />

      @if (actionsId()) {
        <vx-heading-actions [attr.id]="actionsId()" />
      } @else {
        <vx-heading-actions>
          <ng-content select="[slot=actions]" />
        </vx-heading-actions>
      }
    </vx-heading>

    <div
      class="layout-wrapper overflow-auto"
      [class.layout-sidebar-inactive]="!hasSidebar()"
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
      .layout-wrapper {
        height: calc(100vh - 148px);
      }

      .layout-sidebar {
        bottom: 0;
        overflow: auto;
        position: absolute;
        top: 85px;
        width: 300px;
      }

      .layout-main-container {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        height: 100%;
        margin-left: 300px;
        overflow: auto;
      }

      .layout-main {
        flex: 1 1 auto;
      }

      .layout-wrapper.layout-sidebar-inactive .layout-main-container {
        margin-left: 0;
      }
    `,
  ],
})
export class FeatureShellContainer {
  readonly actionsId = input<string>('');
  readonly fallbackTitle = input<string>('');
  readonly hasSidebar = input<boolean>(true, { transform: booleanAttribute });
  readonly titleId = input<string>('');

  protected readonly title = inject(ROUTE_TITLE);
}
