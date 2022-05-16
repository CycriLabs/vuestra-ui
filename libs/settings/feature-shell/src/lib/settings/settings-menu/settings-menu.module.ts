import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterModule } from '@angular/router';
import { SettingsMenuComponent } from './settings-menu.component';

@NgModule({
  imports: [CommonModule, RouterModule, MatIconModule, MatListModule],
  declarations: [SettingsMenuComponent],
  exports: [SettingsMenuComponent],
})
export class SettingsMenuModule {}
