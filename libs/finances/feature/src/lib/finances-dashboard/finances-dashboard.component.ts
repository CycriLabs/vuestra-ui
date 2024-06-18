import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  standalone: true,
  imports: [],
  selector: 'finances-dashboard',
  templateUrl: './finances-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesDashboardComponent {}
