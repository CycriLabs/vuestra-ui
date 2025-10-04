import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'settings-menu',
  imports: [RouterLink, MatIcon, MatListModule],
  template: `
    <mat-list>
      <div class="d-flex align-items-center gap-2" mat-subheader>
        <span class="text-uppercase text-small-strong">General</span>
        <div class="w-100 h-px divider"></div>
      </div>

      <mat-list-item>
        <mat-icon matListItemIcon>person</mat-icon>
        <a [routerLink]="['public-profile']">Public profile</a>
      </mat-list-item>
      <mat-list-item>
        <mat-icon matListItemIcon>language</mat-icon>
        <a [routerLink]="['preferences']">Preferences</a>
      </mat-list-item>
      <mat-list-item>
        <mat-icon matListItemIcon>style</mat-icon>
        <a [routerLink]="['appearance']">Appearance</a>
      </mat-list-item>

      <div class="d-flex align-items-center gap-2" mat-subheader>
        <span class="text-uppercase text-small-strong">Access</span>
        <div class="w-100 h-px divider"></div>
      </div>

      <mat-list-item>
        <mat-icon matListItemIcon>location_city</mat-icon>
        <a>Organizations</a>
      </mat-list-item>
      <mat-list-item>
        <mat-icon matListItemIcon>password</mat-icon>
        <a>Password</a>
      </mat-list-item>
    </mat-list>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsMenuComponent {}
