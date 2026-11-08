import { NgTemplateOutlet } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ROUTE_TITLE } from '@vuestra/core/common';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { HeadingModule } from '../heading';
import { FeatureShellSlots } from './feature-shell-slots';

/**
 * Layout of a feature: a heading with title, badge or tags, description and
 * actions, an optional menubar and sidebar, and the routed content. Pages
 * and the shell itself fill these slots through the slot directives, e.g.
 * `*vxShellActions`; without a registered title, the route title is shown.
 */
@Component({
  selector: 'vx-feature-shell-container',
  imports: [NgTemplateOutlet, RouterOutlet, TranslocoPipe, HeadingModule],
  template: `
    <vx-heading class="shrink-0">
      @if (slots.title(); as titleTemplate) {
        <vx-heading-title>
          <ng-container [ngTemplateOutlet]="titleTemplate" />
        </vx-heading-title>
      } @else {
        <vx-heading-title>
          {{ title() || fallbackTitle() | transloco }}
        </vx-heading-title>
      }
      @if (slots.badge(); as badgeTemplate) {
        <vx-heading-badge>
          <ng-container [ngTemplateOutlet]="badgeTemplate" />
        </vx-heading-badge>
      }
      @if (slots.tags(); as tagsTemplate) {
        <vx-heading-tags>
          <ng-container [ngTemplateOutlet]="tagsTemplate" />
        </vx-heading-tags>
      }
      @if (slots.description(); as descriptionTemplate) {
        <vx-heading-description>
          <ng-container [ngTemplateOutlet]="descriptionTemplate" />
        </vx-heading-description>
      }

      @if (slots.actions(); as actionsTemplate) {
        <vx-heading-actions>
          <ng-container [ngTemplateOutlet]="actionsTemplate" />
        </vx-heading-actions>
      }

      @if (slots.menubar(); as menubarTemplate) {
        <vx-heading-menubar>
          <ng-container [ngTemplateOutlet]="menubarTemplate" />
        </vx-heading-menubar>
      }
    </vx-heading>

    <div class="flex min-h-0 flex-1">
      @if (slots.sidebar(); as sidebarTemplate) {
        <div class="w-[300px] shrink-0 overflow-auto py-6 pl-7">
          <ng-container [ngTemplateOutlet]="sidebarTemplate" />
        </div>
      }

      <div class="flex min-w-0 flex-1 flex-col overflow-auto px-7 py-6">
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
  /** Translation key of the title for routes without a title. */
  readonly fallbackTitle = input<string>('');

  protected readonly slots = inject(FeatureShellSlots);
  protected readonly title = inject(ROUTE_TITLE);
}
