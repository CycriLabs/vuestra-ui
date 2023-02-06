import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NoDataPanelComponent } from './no-data-panel.component';

@NgModule({
  imports: [CommonModule, MatIconModule, MatButtonModule],
  declarations: [NoDataPanelComponent],
  exports: [NoDataPanelComponent],
})
export class NoDataPanelModule {}
