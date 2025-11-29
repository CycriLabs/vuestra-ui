import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'settings-menu',
  imports: [RouterLink, MatIcon, MatListModule, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.menu'">
      <mat-list>
        <div class="flex items-center gap-2" mat-subheader>
          <span class="uppercase text-small-strong">
            {{ t('general') }}
          </span>
          <div class="w-full h-px divider"></div>
        </div>

        <mat-list-item>
          <mat-icon matListItemIcon>person</mat-icon>
          <a [routerLink]="['public-profile']">
            {{ t('publicProfile') }}
          </a>
        </mat-list-item>
        <mat-list-item>
          <mat-icon matListItemIcon>language</mat-icon>
          <a [routerLink]="['preferences']">
            {{ t('preferences') }}
          </a>
        </mat-list-item>
        <mat-list-item>
          <mat-icon matListItemIcon>style</mat-icon>
          <a [routerLink]="['appearance']">
            {{ t('appearance') }}
          </a>
        </mat-list-item>

        <div class="flex items-center gap-2" mat-subheader>
          <span class="uppercase text-small-strong">
            {{ t('access') }}
          </span>
          <div class="w-full h-px divider"></div>
        </div>

        <mat-list-item>
          <mat-icon matListItemIcon>location_city</mat-icon>
          <a>{{ t('organizations') }}</a>
        </mat-list-item>
        <mat-list-item>
          <mat-icon matListItemIcon>password</mat-icon>
          <a>{{ t('password') }}</a>
        </mat-list-item>
      </mat-list>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsMenu {}
