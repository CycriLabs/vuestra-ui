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
      <eamx-list>
        <eamx-list-subheader [label]="t('general')" />

        <eamx-list-item>
          <eamx-icon>person</eamx-icon>
          <a [routerLink]="['public-profile']">
            {{ t('publicProfile') }}
          </a>
        </eamx-list-item>
        <eamx-list-item>
          <eamx-icon>language</eamx-icon>
          <a [routerLink]="['preferences']">
            {{ t('preferences') }}
          </a>
        </eamx-list-item>
        <eamx-list-item>
          <eamx-icon>style</eamx-icon>
          <a [routerLink]="['appearance']">
            {{ t('appearance') }}
          </a>
        </eamx-list-item>

        <eamx-list-subheader [label]="t('access')" />

        <eamx-list-item>
          <eamx-icon>location_city</eamx-icon>
          <a>{{ t('organizations') }}</a>
        </eamx-list-item>
        <eamx-list-item>
          <eamx-icon>password</eamx-icon>
          <a>{{ t('password') }}</a>
        </eamx-list-item>
      </eamx-list>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsMenu {}
