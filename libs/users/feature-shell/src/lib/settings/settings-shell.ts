import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import {
  FeatureShellActions,
  FeatureShellContainer,
  FeatureShellSidebar,
} from '@vuestra/components/feature-shell-container';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { SettingsMenu } from './settings-menu/settings-menu';

@Component({
  selector: 'settings-shell',
  imports: [
    RouterLink,
    Button,
    TranslocoDirective,
    FeatureShellActions,
    FeatureShellContainer,
    FeatureShellSidebar,
    SettingsMenu,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings'">
      <vx-feature-shell-container fallbackTitle="settings.label">
        <a
          *vxShellActions
          routerLink="/users/profiles"
          variant="outline"
          vx-button
        >
          {{ t('goToYourPersonalProfile') }}
        </a>

        <settings-menu *vxShellSidebar />
      </vx-feature-shell-container>
    </ng-container>
  `,
})
export class SettingsShell {}
