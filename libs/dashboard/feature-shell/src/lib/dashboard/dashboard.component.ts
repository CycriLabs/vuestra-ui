import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NoDataPanelComponent } from '@eam-js/components/no-data-panel';

@Component({
  standalone: true,
  imports: [CommonModule, NoDataPanelComponent],
  selector: 'dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {}
