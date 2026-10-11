import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@eam-js/components/icon';
import { ListImports } from '@eam-js/components/list';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'settings-menu',
  imports: [RouterLink, TranslocoDirective, Icon, ListImports],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.menu'">
      <vx-list>
        <vx-list-subheader [label]="t('general')" />

        <vx-list-item>
          <vx-icon>person</vx-icon>
          <a [routerLink]="['public-profile']">
            {{ t('publicProfile') }}
          </a>
        </vx-list-item>
        <vx-list-item>
          <vx-icon>language</vx-icon>
          <a [routerLink]="['preferences']">
            {{ t('preferences') }}
          </a>
        </vx-list-item>
        <vx-list-item>
          <vx-icon>style</vx-icon>
          <a [routerLink]="['appearance']">
            {{ t('appearance') }}
          </a>
        </vx-list-item>

        <vx-list-subheader [label]="t('access')" />

        <vx-list-item>
          <vx-icon>location_city</vx-icon>
          <a>{{ t('organizations') }}</a>
        </vx-list-item>
        <vx-list-item>
          <vx-icon>password</vx-icon>
          <a>{{ t('password') }}</a>
        </vx-list-item>
      </vx-list>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsMenu {}
