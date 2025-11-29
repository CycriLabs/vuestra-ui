import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'app-command-bar-links',
  imports: [RouterLink, MatButton, TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <div class="grid grid-cols-1 gap-2 p-2 lg:grid-cols-2">
        <div class="flex flex-col gap-1">
          <div class="text-muted text-small uppercase">
            {{ t('organizations') }}
          </div>

          <a mat-stroked-button routerLink="/organizations">
            {{ t('organization-administration') }}
          </a>
          <a mat-stroked-button routerLink="/organizations/persons">
            {{ t('employees') }}
          </a>

          <div class="text-muted text-small uppercase">
            {{ t('finances') }}
          </div>
          <a mat-stroked-button routerLink="/finances/dashboard">
            {{ t('dashboard') }}
          </a>
          <a mat-stroked-button routerLink="/finances/accounts">{{
            t('accounts')
          }}</a>
          <a mat-stroked-button routerLink="/finances/transactions">
            {{ t('transactions') }}
          </a>
        </div>

        <div class="flex flex-col gap-1">
          <div class="text-muted text-small uppercase">
            {{ t('projects') }}
          </div>
          <a mat-stroked-button routerLink="/projects">{{ t('overview') }}</a>
          <a mat-stroked-button routerLink="/issues">{{ t('issues') }}</a>

          <div class="text-muted text-small uppercase">
            {{ t('personal') }}
          </div>
          <a mat-stroked-button routerLink="/users/profiles">
            {{ t('profile') }}
          </a>
          <a mat-stroked-button routerLink="/profile/settings">
            {{ t('settings') }}
          </a>
          <a mat-stroked-button routerLink="/profile/settings/appearance">
            {{ t('appearance') }}
          </a>

          <div class="text-muted text-small uppercase">
            {{ t('about') }}
          </div>
          <a mat-stroked-button routerLink="/blog">{{ t('blog') }}</a>
        </div>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'w-full overflow-hidden overflow-y-auto' },
})
export class AppCommandBarLinks {}
