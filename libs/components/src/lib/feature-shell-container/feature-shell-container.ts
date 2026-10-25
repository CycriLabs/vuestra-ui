import { NgTemplateOutlet } from '@angular/common';
import { booleanAttribute, Component, inject, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ROUTE_TITLE } from '@eam-js/core/common';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { BreadcrumbComponent } from '../breadcrumb';
import { HeadingModule } from '../heading';
import { FeatureShellSlots } from './feature-shell-slots';

@Component({
  selector: 'vx-feature-shell-container',
  imports: [
    NgTemplateOutlet,
    RouterOutlet,
    TranslocoPipe,
    BreadcrumbComponent,
    HeadingModule,
  ],
  template: `
    <vx-heading class="shrink-0">
      @if (slots.title(); as titleTemplate) {
        <vx-heading-title>
          <ng-container [ngTemplateOutlet]="titleTemplate" />
        </vx-heading-title>
      } @else if (titleId()) {
        <!-- the portal brings its own <h1> -->
        <div class="vx-heading-title" [attr.id]="titleId()"></div>
      } @else {
        <vx-heading-title>
          {{ title() || fallbackTitle() | transloco }}
        </vx-heading-title>
      }
      <vx-breadcrumb />

      @if (slots.actions(); as actionsTemplate) {
        <vx-heading-actions>
          <ng-container [ngTemplateOutlet]="actionsTemplate" />
        </vx-heading-actions>
      } @else if (actionsId()) {
        <vx-heading-actions [attr.id]="actionsId()" />
      } @else {
        <vx-heading-actions>
          <ng-content select="[slot=actions]" />
        </vx-heading-actions>
      }

      @if (slots.menubar(); as menubarTemplate) {
        <vx-heading-menubar>
          <ng-container [ngTemplateOutlet]="menubarTemplate" />
        </vx-heading-menubar>
      } @else if (menubarId()) {
        <vx-heading-menubar [attr.id]="menubarId()" />
      }
    </vx-heading>

    <div class="flex min-h-0 flex-1">
      @if (slots.sidebar(); as sidebarTemplate) {
        <div class="w-[300px] shrink-0 overflow-auto p-3">
          <ng-container [ngTemplateOutlet]="sidebarTemplate" />
        </div>
      } @else if (hasSidebar()) {
        <div class="w-[300px] shrink-0 overflow-auto p-3">
          <ng-content select="[slot=sidebar]" />
        </div>
      }

      <div class="flex min-w-0 flex-1 flex-col overflow-auto p-3">
        <div class="flex-auto">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  providers: [FeatureShellSlots],
  host: { class: 'flex h-full flex-col' },
})
export class FeatureShellContainer {
  readonly actionsId = input<string>('');
  readonly fallbackTitle = input<string>('');
  readonly hasSidebar = input<boolean>(true, { transform: booleanAttribute });
  /**
   * Id of an optional full-width row below the heading. Routed children fill
   * it via `vx-heading-actions-portal`, e.g. with a tab nav bar. It stays
   * hidden while empty.
   */
  readonly menubarId = input<string>('');
  readonly titleId = input<string>('');

  protected readonly slots = inject(FeatureShellSlots);
  protected readonly title = inject(ROUTE_TITLE);
}
