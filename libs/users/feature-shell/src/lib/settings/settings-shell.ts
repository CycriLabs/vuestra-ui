import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { FeatureShellContainer } from '@eam-js/components/feature-shell-container';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { SettingsMenu } from './settings-menu/settings-menu';

@Component({
  selector: 'settings-shell',
  imports: [
    RouterLink,
    Button,
    TranslocoDirective,
    FeatureShellContainer,
    SettingsMenu,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings'">
      <vx-feature-shell-container fallbackTitle="settings.label">
        <ng-container slot="actions">
          <a routerLink="/users/profiles" variant="outline" vx-button>
            {{ t('goToYourPersonalProfile') }}
          </a>
        </ng-container>

        <ng-container slot="sidebar">
          <settings-menu />
        </ng-container>
      </vx-feature-shell-container>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsShell {}
