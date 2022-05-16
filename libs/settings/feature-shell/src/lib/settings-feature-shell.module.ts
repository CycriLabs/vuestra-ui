import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { SettingsModule } from './settings/settings.module';

@NgModule({
  imports: [CommonModule, SettingsModule],
})
export class SettingsFeatureShellModule {}
