import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { ROUTE_TITLE } from '@eam-js/core';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { FinancesSidebarComponent } from '../finances-sidebar/finances-sidebar.component';

@Component({
  imports: [
    RouterOutlet,
    TranslocoPipe,
    BreadcrumbComponent,
    HeadingModule,
    FinancesSidebarComponent,
  ],
  template: `
    <eamx-heading>
      <eamx-heading-title>
        {{ title() || 'finances.label' | transloco }}
      </eamx-heading-title>
      <eamx-breadcrumb />

      <eamx-heading-actions id="finances-shell-actions__portal" />
    </eamx-heading>

    <div class="layout-wrapper layout-static overflow-auto">
      <div class="layout-sidebar p-3">
        <finances-sidebar />
      </div>

      <div class="layout-main-container p-3">
        <div class="layout-main">
          <router-outlet />
        </div>
      </div>
    </div>
  `,
  styleUrl: 'finances-shell.scss',
  selector: 'finances-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesShell {
  protected readonly title = inject(ROUTE_TITLE);
}
