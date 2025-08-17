import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  imports: [CurrencyPipe, MatCardModule],
  selector: 'transaction-stats',
  template: `
    <div class="grid grid-nogutter gap-2 mb-2">
      <div class="col">
        <mat-card appearance="outlined">
          <mat-card-content class="d-flex flex-column">
            <span class="text-muted text-small">Transactions</span>
            <span class="mat-body-strong">{{ totalCount() }}</span>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="col">
        <mat-card appearance="outlined">
          <mat-card-content class="d-flex flex-column">
            <span class="text-muted text-small">Debit</span>
            <span class="mat-body-strong">{{ debit() | currency: '€' }}</span>
          </mat-card-content>
        </mat-card>
      </div>

      <div class="col">
        <mat-card appearance="outlined">
          <mat-card-content class="d-flex flex-column">
            <span class="text-muted text-small">Credit</span>
            <span class="mat-body-strong">{{ credit() | currency: '€' }}</span>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionStats {
  readonly debit = input.required<number>();
  readonly credit = input.required<number>();
  readonly totalCount = input.required<number>();
}
