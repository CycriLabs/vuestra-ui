import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';

interface SettingsSection {
  path: string;
  icon: string;
  key: string;
}

interface SettingsGroup {
  key: string;
  sections: SettingsSection[];
}

const GROUPS: SettingsGroup[] = [
  {
    key: 'accounts',
    sections: [
      { path: 'portfolio', icon: 'wallet', key: 'portfolio' },
      { path: 'securities', icon: 'candlestick_chart', key: 'securities' },
      {
        path: 'exchange-rates',
        icon: 'currency_exchange',
        key: 'exchange-rates',
      },
      { path: 'institutions', icon: 'apartment', key: 'institutions' },
    ],
  },
  {
    key: 'transactions',
    sections: [
      { path: 'categories', icon: 'category', key: 'categories' },
      { path: 'merchants', icon: 'point_of_sale', key: 'merchants' },
      { path: 'tags', icon: 'sell', key: 'tags' },
      { path: 'rules', icon: 'rule_settings', key: 'rules' },
    ],
  },
];

@Component({
  selector: 'settings-overview',
  imports: [RouterLink, TranslocoDirective, CardImports, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-settings'">
      <div class="flex flex-col gap-6">
        @for (group of groups; track group.key) {
          <section class="flex flex-col gap-3">
            <h2 class="vx-text-semibold">{{ t(group.key) }}</h2>
            <div
              class="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-3"
            >
              @for (section of group.sections; track section.path) {
                <vx-card
                  class="hover:bg-muted/40 h-full w-full cursor-pointer gap-2 py-4"
                  [routerLink]="[section.path]"
                >
                  <vx-card-header class="gap-3 px-4">
                    <vx-icon class="order-first">{{ section.icon }}</vx-icon>
                    <vx-card-title>{{ t(section.key) }}</vx-card-title>
                  </vx-card-header>
                  <vx-card-content
                    class="vx-text-sm text-muted-foreground px-4"
                  >
                    {{ t(section.key + '-description') }}
                  </vx-card-content>
                </vx-card>
              }
            </div>
          </section>
        }
      </div>
    </ng-container>
  `,
})
export class SettingsOverview {
  protected readonly groups = GROUPS;
}
