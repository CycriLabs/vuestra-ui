import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  imports: [],
  template: `Finances Dashboard`,
  selector: 'finances-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FinancesDashboard {}
