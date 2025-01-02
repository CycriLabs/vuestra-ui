import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AccountsStore } from '../accounts.store';
import { FinancesSidebarComponent } from '../finances-sidebar/finances-sidebar.component';

@Component({
  imports: [RouterOutlet, FinancesSidebarComponent],
  selector: 'finances-shell',
  templateUrl: './finances-shell.component.html',
  styleUrl: 'finances-shell.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [AccountsStore],
})
export class FinancesShellComponent {}
