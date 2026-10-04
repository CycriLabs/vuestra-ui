import { CurrencyPipe, PercentPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IncomeStatementDto } from '@eam-js/finances/api';

/** Income, expenses, net result and savings rate of a period. */
@Component({
  selector: 'report-summary',
  imports: [CurrencyPipe, PercentPipe, TranslocoDirective],
  template: `
    <dl
      *transloco="let t; prefix: 'finances.sec-reports'"
      class="grid grid-cols-2 gap-3 lg:grid-cols-4"
    >
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="eamx-text-muted-xs">{{ t('income') }}</dt>
        <dd class="text-success text-2xl font-semibold tabular-nums">
          {{ statement().income | currency: statement().currency }}
        </dd>
      </div>
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="eamx-text-muted-xs">{{ t('expense') }}</dt>
        <dd class="text-error text-2xl font-semibold tabular-nums">
          {{ statement().expense | currency: statement().currency }}
        </dd>
      </div>
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="eamx-text-muted-xs">{{ t('net') }}</dt>
        <dd
          class="text-2xl font-semibold tabular-nums"
          [class.text-error]="statement().net < 0"
        >
          {{ statement().net | currency: statement().currency }}
        </dd>
      </div>
      <div class="flex flex-col rounded-lg border px-4 py-3">
        <dt class="eamx-text-muted-xs">{{ t('savings-rate') }}</dt>
        <dd
          class="text-2xl font-semibold tabular-nums"
          [class.text-error]="(statement().savingsRate ?? 0) < 0"
        >
          @if (statement().savingsRate !== null) {
            {{ statement().savingsRate | percent: '1.0-1' }}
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
