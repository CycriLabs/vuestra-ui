import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'settings-shell',
  imports: [RouterOutlet],
  template: `<router-outlet />`,
})
export class SettingsShell {}
