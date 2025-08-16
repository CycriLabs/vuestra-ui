import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  imports: [RouterOutlet],
  template: `<router-outlet />`,
  selector: 'settings-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsShell {}
