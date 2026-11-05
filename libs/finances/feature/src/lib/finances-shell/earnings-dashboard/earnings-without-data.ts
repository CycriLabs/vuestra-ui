import { Component, input } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { EarningsSecurityDto } from '@vuestra/finances/api';
import { SecurityAvatar } from '@vuestra/finances/ui';

/** Tracked securities without any earnings data. */
@Component({
  selector: 'earnings-without-data',
  imports: [SecurityAvatar, Tag, TranslocoDirective],
  template: `
    <ul
      *transloco="let t; prefix: 'finances.sec-earnings.list'"
      class="divide-y"
    >
      @for (security of securities(); track security.securityId) {
        <li class="flex flex-wrap items-center gap-3 py-2" data-test="security">
          <security-avatar
            size="s"
            [name]="security.name"
            [securityId]="security.securityId"
            [ticker]="security.ticker"
          />
          <span class="flex min-w-0 grow flex-col">
            <span class="flex items-center gap-2 text-sm">
              <span class="font-medium">{{ security.ticker }}</span>
              <span class="text-muted-foreground truncate text-xs">{{
                security.name
              }}</span>
            </span>
            @if (security.isin) {
              <span class="text-muted-foreground text-xs">{{
                security.isin
              }}</span>
            }
          </span>
          <span class="flex gap-1">
            @if (security.watched) {
              <vx-tag prependIcon="visibility" variant="secondary">
                {{ t('watched') }}
              </vx-tag>
            }
            @if (security.owned) {
              <vx-tag prependIcon="account_balance_wallet" variant="primary">
                {{ t('owned') }}
              </vx-tag>
            }
          </span>
        </li>
      }
    </ul>
  `,
})
export class EarningsWithoutData {
  readonly securities = input.required<EarningsSecurityDto[]>();
}
