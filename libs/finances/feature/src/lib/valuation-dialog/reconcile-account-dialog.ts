import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { ApiErrorBox } from '@eam-js/components/notification';
import { Textarea } from '@eam-js/components/textarea';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { format } from '@eam-js/core/time';
import { AccountDto } from '@eam-js/finances/api';
import { ValuationsApiService } from '@eam-js/finances/data-access';
import { lastValueFrom, switchMap, timer } from 'rxjs';
import { TranslocoCurrencyPipe } from '@eam-js/core/l10n';

export interface ReconcileAccountDialogData {
  account: AccountDto;
}

const DATE_FORMAT = 'yyyy-MM-dd';
const PREVIEW_DELAY_MS = 400;

/**
 * Compares the calculated balance of an account with the actual one, e.g.
 * from a bank statement. Confirming stores the actual balance as
 * reconciliation instead of a correcting transaction.
 */
@Component({
  selector: 'reconcile-account-dialog',
  imports: [
    TranslocoCurrencyPipe,
    MatDatepickerModule,
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    ApiErrorBox,
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-valuations'"
      [formRoot]="form"
    >
      <div icon="fact_check" vx-dialog-title>
        {{ t('reconcile-title', { name: data.account.name }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }

          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="reconcile-balance" vxLabel>
                {{ t('actual-balance') }} ({{ data.account.currency }})
              </label>
              <input
                id="reconcile-balance"
                step=".01"
                type="number"
                vxInput
                [formField]="form.balance"
              />
              <vx-hint>{{ t('actual-balance-hint') }}</vx-hint>
            </vx-form-field>

            <vx-form-field>
              <label for="reconcile-date" vxLabel>{{ t('date') }}</label>
              <input
                id="reconcile-date"
                vxInput
                [formField]="form.date"
                [matDatepicker]="datepicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
              <mat-datepicker #datepicker />
            </vx-form-field>
          </div>

          <dl
            class="vx-text-sm grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 rounded-md border px-4 py-3"
            [class.opacity-50]="preview.isLoading()"
          >
            <dt class="text-on-muted">{{ t('calculated-balance') }}</dt>
            <dd class="text-right tabular-nums">
              {{
                preview.value()?.calculatedBalance ?? null
                  | translocoCurrency: 'symbol' : {} : data.account.currency
              }}
            </dd>
            <dt class="text-on-muted">{{ t('actual-balance') }}</dt>
            <dd class="text-right tabular-nums">
              {{
                model().balance
                  | translocoCurrency: 'symbol' : {} : data.account.currency
              }}
            </dd>
            <dt class="border-t pt-1 font-medium">{{ t('difference') }}</dt>
            <dd
              class="border-t pt-1 text-right font-medium tabular-nums"
              [class.text-error]="difference() !== 0"
              [class.text-success]="difference() === 0"
            >
              {{
                difference()
                  | translocoCurrency: 'symbol' : {} : data.account.currency
              }}
            </dd>
          </dl>
          @if (difference() === 0 && preview.hasValue()) {
            <span class="vx-text-muted-xs">{{ t('in-sync') }}</span>
          }

          <vx-form-field>
            <label for="reconcile-notes" vxLabel>{{ t('notes') }}</label>
            <textarea
              id="reconcile-notes"
              rows="2"
              vxTextarea
              [formField]="form.notes"
            ></textarea>
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(false)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>fact_check</vx-icon>
          {{ t('reconcile') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class ReconcileAccountDialog {
  private readonly service = inject(ValuationsApiService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<ReconcileAccountDialogData>(DIALOG_DATA);

  readonly error = signal<ApiError | null>(null);

  protected readonly model = signal({
    date: new Date(),
    balance: this.data.account.balance,
    notes: '',
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.date);
      required(schemaPath.balance);
    },
    {
      submission: {
        action: async f => {
          const { date, balance, notes } = f().value();
          try {
            await lastValueFrom(
              this.service.reconcile(
                this.data.account.id,
                createPayload({
                  date: format(date, DATE_FORMAT),
                  balance,
                  notes: notes.trim() || null,
                })
              )
            );
            this.dialogRef.close(true);
          } catch (err: unknown) {
            this.error.set(err as ApiError);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  /**
   * Calculated balance at the date; reloaded after typing pauses. Reads the
   * date and balance fields only, so editing the notes does not reload it.
   */
  protected readonly preview = rxResource({
    params: () => {
      const date = this.form.date().value();
      const balance = this.form.balance().value();
      return date && typeof balance === 'number'
        ? { date: format(date, DATE_FORMAT), balance }
        : undefined;
    },
    stream: ({ params }) =>
      timer(PREVIEW_DELAY_MS).pipe(
        switchMap(() =>
          this.service.previewReconciliation(this.data.account.id, params)
        )
      ),
  });

  protected readonly difference = computed(() => {
    const calculated = this.preview.value()?.calculatedBalance;
    return typeof calculated === 'number'
      ? Math.round((this.model().balance - calculated) * 100) / 100
      : 0;
  });
}
