import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'finances-settings-shell',
  template: `settings`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsShellComponent {}
