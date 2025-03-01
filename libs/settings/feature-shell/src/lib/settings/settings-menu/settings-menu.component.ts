import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink, MatIcon, MatListModule],
  selector: 'settings-menu',
  templateUrl: './settings-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsMenuComponent {}
