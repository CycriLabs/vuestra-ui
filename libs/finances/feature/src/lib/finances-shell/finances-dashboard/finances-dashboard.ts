import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'finances-dashboard',
  imports: [],
  template: `Finances Dashboard`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesDashboard {}
