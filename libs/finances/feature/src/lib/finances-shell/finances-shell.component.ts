import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterOutlet } from '@angular/router';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { CoreFacade } from '@eam-js/core';
import { AccountsStore } from '../accounts.store';
import { FinancesSidebarComponent } from '../finances-sidebar/finances-sidebar.component';

@Component({
  imports: [
    RouterOutlet,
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
  #coreFacade = inject(CoreFacade);

  title = toSignal(this.#coreFacade.selectTitle());
}
