import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { ROUTE_TITLE } from '@eam-js/core';
import { TranslocoPipe } from '@eam-js/core/i18n';
import { AccountsStore } from '../accounts.store';
import { FinancesSidebarComponent } from '../finances-sidebar/finances-sidebar.component';

@Component({
  imports: [
    RouterOutlet,
    TranslocoPipe,
    BreadcrumbComponent,
    HeadingModule,
    FinancesSidebarComponent,
  ],
  selector: 'finances-shell',
  templateUrl: './finances-shell.component.html',
  styleUrl: 'finances-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountsStore],
})
export class FinancesShellComponent {
  protected readonly title = inject(ROUTE_TITLE);
}
