import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IncomeStatementDto } from '@vuestra/finances/api';
import {
  TranslocoCurrencyPipe,
  TranslocoPercentPipe,
} from '@vuestra/core/l10n';

/** Income, expenses, net result and savings rate of a period. */
@Component({
  selector: 'report-summary',
  imports: [TranslocoCurrencyPipe, TranslocoPercentPipe, TranslocoDirective],
  template: `
    <dl
      *transloco="let t; prefix: 'finances.sec-reports'"
      class="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="text-muted-foreground text-xs">{{ t('income') }}</dt>
        <dd class="text-success text-2xl font-semibold tabular-nums">
          {{
            statement().income
              | translocoCurrency: 'symbol' : {} : statement().currency
          }}
        </dd>
      </div>
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="text-muted-foreground text-xs">{{ t('expense') }}</dt>
        <dd class="text-destructive text-2xl font-semibold tabular-nums">
          {{
            statement().expense
              | translocoCurrency: 'symbol' : {} : statement().currency
          }}
        </dd>
      </div>
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="text-muted-foreground text-xs">{{ t('net') }}</dt>
        <dd
          class="text-2xl font-semibold tabular-nums"
          [class.text-destructive]="statement().net < 0"
        >
          {{
            statement().net
              | translocoCurrency: 'symbol' : {} : statement().currency
          }}
        </dd>
      </div>
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="text-muted-foreground text-xs">{{ t('savings-rate') }}</dt>
        <dd
          class="text-2xl font-semibold tabular-nums"
          [class.text-destructive]="(statement().savingsRate ?? 0) < 0"
        >
          @if (statement().savingsRate !== null) {
            {{
              statement().savingsRate
                | translocoPercent: { maximumFractionDigits: 1 }
            }}
          } @else {
            –
          }
        </dd>
      </div>
    </dl>
  `,
})
export class ReportSummary {
  readonly statement = input.required<IncomeStatementDto>();
}
