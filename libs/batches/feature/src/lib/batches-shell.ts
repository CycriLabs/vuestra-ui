import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FeatureShellContainer,
  FeatureShellMenubar,
} from '@vuestra/components/feature-shell-container';
import { TabNavImports } from '@vuestra/components/tabs';
import { TranslocoDirective } from '@vuestra/core/i18n';

/** Frame of the batch management with the navigation between its views. */
@Component({
  selector: 'batches-shell',
  imports: [
    FeatureShellContainer,
    FeatureShellMenubar,
    RouterLink,
    TabNavImports,
    TranslocoDirective,
  ],
  template: `
    <vx-feature-shell-container fallbackTitle="batches.title">
      <ng-container *transloco="let t; prefix: 'batches'">
        <nav
          *vxShellMenubar
          class="-ml-3"
          variant="underline"
          vx-tab-nav-bar
          [attr.aria-label]="t('title')"
        >
          <a routerLink="jobs" vxTabLink>{{ t('tabs.jobs') }}</a>
          <a routerLink="schedules" vxTabLink>{{ t('tabs.schedules') }}</a>
          <a routerLink="executions" vxTabLink>{{ t('tabs.executions') }}</a>
        </nav>
      </ng-container>
    </vx-feature-shell-container>
  `,
  host: { class: 'block h-full' },
})
export class BatchesShell {}
