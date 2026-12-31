import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { TranslocoDirective } from '@vuestra/core/i18n';

@Component({
  selector: 'app-command-bar-links',
  imports: [RouterLink, Button, TranslocoDirective],
  template: `
    <ng-container *transloco="let t">
      <div class="grid grid-cols-1 gap-2 p-2 lg:grid-cols-2">
        <div class="flex flex-col gap-1">
          <div class="text-muted-foreground text-xs uppercase">
            {{ t('organizations') }}
          </div>

          <a routerLink="/organizations" variant="outline" vx-button>
            {{ t('organizations') }}
          </a>
          <a routerLink="/organizations/persons" variant="outline" vx-button>
            {{ t('employees') }}
          </a>
          <a
            routerLink="/organizations/desk-booking"
            variant="outline"
            vx-button
          >
            {{ t('desk-booking') }}
          </a>
          <a routerLink="/organizations/bookings" variant="outline" vx-button>
            {{ t('bookings') }}
          </a>

          <div class="text-muted-foreground text-xs uppercase">
            {{ t('finances') }}
          </div>
          <a routerLink="/finances/dashboard" variant="outline" vx-button>
            {{ t('dashboard') }}
          </a>
          <a routerLink="/finances/accounts" variant="outline" vx-button>
            {{ t('accounts') }}
          </a>
          <a routerLink="/finances/transactions" variant="outline" vx-button>
            {{ t('transactions') }}
          </a>
        </div>

        <div class="flex flex-col gap-1">
          <div class="text-muted-foreground text-xs uppercase">
            {{ t('projects') }}
          </div>
          <a routerLink="/projects" variant="outline" vx-button>
            {{ t('overview') }}
          </a>
          <a routerLink="/issues" variant="outline" vx-button>
            {{ t('issues') }}
          </a>
          <a routerLink="/agent-sessions" variant="outline" vx-button>
            {{ t('agent-sessions') }}
          </a>

          <div class="text-muted-foreground text-xs uppercase">
            {{ t('notes') }}
          </div>
          <a routerLink="/notes" variant="outline" vx-button>
            {{ t('notes-home') }}
          </a>

          <div class="text-muted-foreground text-xs uppercase">
            {{ t('personal') }}
          </div>
          <a routerLink="/users/profiles" variant="outline" vx-button>
            {{ t('profile') }}
          </a>
          <a routerLink="/profile/settings" variant="outline" vx-button>
            {{ t('settings') }}
          </a>
          <a
            routerLink="/profile/settings/appearance"
            variant="outline"
            vx-button
          >
            {{ t('appearance') }}
          </a>

          <div class="text-muted-foreground text-xs uppercase">
            {{ t('system') }}
          </div>
          <a routerLink="/batches" variant="outline" vx-button>
            {{ t('batch-jobs') }}
          </a>

          <div class="text-muted-foreground text-xs uppercase">
            {{ t('about') }}
          </div>
          <a routerLink="/blog" variant="outline" vx-button>
            {{ t('blog') }}
          </a>
        </div>
      </div>
    </ng-container>
  `,
  host: { class: 'w-full overflow-hidden overflow-y-auto' },
})
export class AppCommandBarLinks {}
