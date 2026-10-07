import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { TranslocoDirective } from '@eam-js/core/i18n';

@Component({
  selector: 'app-command-bar-links',
  imports: [RouterLink, Button, TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <div class="grid grid-cols-1 gap-2 p-2 lg:grid-cols-2">
        <div class="flex flex-col gap-1">
          <div class="eamx-text-muted-xs uppercase">
            {{ t('organizations') }}
          </div>

          <a eamx-button routerLink="/organizations" variant="outline">
            {{ t('organization-administration') }}
          </a>
          <a eamx-button routerLink="/organizations/persons" variant="outline">
            {{ t('employees') }}
          </a>

          <div class="eamx-text-muted-xs uppercase">
            {{ t('finances') }}
          </div>
          <a eamx-button routerLink="/finances/dashboard" variant="outline">
            {{ t('dashboard') }}
          </a>
          <a eamx-button routerLink="/finances/accounts" variant="outline">
            {{ t('accounts') }}
          </a>
          <a eamx-button routerLink="/finances/transactions" variant="outline">
            {{ t('transactions') }}
          </a>
        </div>

        <div class="flex flex-col gap-1">
          <div class="eamx-text-muted-xs uppercase">
            {{ t('projects') }}
          </div>
          <a eamx-button routerLink="/projects" variant="outline">
            {{ t('overview') }}
          </a>
          <a eamx-button routerLink="/issues" variant="outline">
            {{ t('issues') }}
          </a>

          <div class="eamx-text-muted-xs uppercase">
            {{ t('notes') }}
          </div>
          <a eamx-button routerLink="/notes" variant="outline">
            {{ t('notes-home') }}
          </a>

          <div class="eamx-text-muted-xs uppercase">
            {{ t('personal') }}
          </div>
          <a eamx-button routerLink="/users/profiles" variant="outline">
            {{ t('profile') }}
          </a>
          <a eamx-button routerLink="/profile/settings" variant="outline">
            {{ t('settings') }}
          </a>
          <a
            eamx-button
            routerLink="/profile/settings/appearance"
            variant="outline"
          >
            {{ t('appearance') }}
          </a>

          <div class="eamx-text-muted-xs uppercase">
            {{ t('about') }}
          </div>
          <a eamx-button routerLink="/blog" variant="outline">
            {{ t('blog') }}
          </a>
        </div>
      </div>
    </ng-container>
  `,
  host: { class: 'w-full overflow-hidden overflow-y-auto' },
})
export class AppCommandBarLinks {}
