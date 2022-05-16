import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'settings-menu',
  templateUrl: './settings-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsMenuComponent {}
