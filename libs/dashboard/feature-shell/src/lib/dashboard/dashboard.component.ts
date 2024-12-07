import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NoDataPanelComponent } from '@eam-js/components/no-data-panel';

@Component({
  imports: [NoDataPanelComponent],
  selector: 'dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {}
