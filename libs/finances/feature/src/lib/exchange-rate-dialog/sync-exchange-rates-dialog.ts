import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, validate } from '@angular/forms/signals';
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
import { NotificationBox } from '@eam-js/components/notification';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import {
  ExchangeRateSyncDto,
  SyncExchangeRatesDto,
} from '@eam-js/finances/api';
import { ExchangeRatesApiService } from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';
import {
  formatRateDate,
  syncScope,
  toServerErrors,
} from './exchange-rate-model';

const I18N = 'finances.sec-exchange-rates';

export interface SyncExchangeRatesDialogData {
  /** The running or last run, if any; describes what is synchronized. */
  sync?: ExchangeRateSyncDto | null;
}

interface SyncModel {
  startDate: Date | null;
  endDate: Date | null;
}

export function toSyncExchangeRates(model: SyncModel): SyncExchangeRatesDto {
  return {
    startDate: model.startDate ? formatRateDate(model.startDate) : undefined,
    endDate: model.endDate ? formatRateDate(model.endDate) : undefined,
  };
}

function endOfToday(): Date {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return today;
}

/**
 * Starts a synchronization of the rates with the central exchange-rate
 * server. The backend runs it in the background; the dialog closes with the
 * started run.
 */
@Component({
  selector: 'sync-exchange-rates-dialog',
  imports: [
    MatDatepickerModule,
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-exchange-rates'"
      [formRoot]="form"
    >
      <div icon="sync" vx-dialog-title>{{ t('sync-title') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }
          <p>{{ t('sync-description') }}</p>
          @if (scope; as scope) {
            <p class="vx-text-muted-xs">{{ t(scope.key, scope.params) }}</p>
          }

          <div class="grid gap-x-3 gap-y-2 sm:grid-cols-2">
            <vx-form-field>
              <label for="sync-start-date" vxLabel>
                {{ t('sync-start-date') }}
              </label>
              <input
                id="sync-start-date"
                vxInput
                [formField]="form.startDate"
                [matDatepicker]="startPicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="startPicker" />
              <mat-datepicker #startPicker />
            </vx-form-field>
            <vx-form-field>
              <label for="sync-end-date" vxLabel>
                {{ t('sync-end-date') }}
              </label>
              <input
                id="sync-end-date"
                vxInput
                [formField]="form.endDate"
                [matDatepicker]="endPicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="endPicker" />
              <mat-datepicker #endPicker />
            </vx-form-field>
          </div>
          <span class="vx-text-muted-xs">{{ t('sync-range-hint') }}</span>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>sync</vx-icon>
          {{ t('sync-start') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class SyncExchangeRatesDialog {
  private readonly service = inject(ExchangeRatesApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<ExchangeRateSyncDto | null>>(DialogRef);
  private readonly data = inject<SyncExchangeRatesDialogData | null>(
    DIALOG_DATA,
    { optional: true }
  );

  protected readonly scope = this.data?.sync ? syncScope(this.data.sync) : null;

  readonly error = signal('');

  protected readonly model = signal<SyncModel>({
    startDate: null,
    endDate: null,
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      validate(schemaPath.endDate, ({ value }) => {
        const endDate = value();
        return endDate && endDate > endOfToday()
          ? { kind: 'future', message: this.message('sync-errors.future') }
          : undefined;
      });
      validate(schemaPath.startDate, ({ value, valueOf }) => {
        const startDate = value();
        const endDate = valueOf(schemaPath.endDate) ?? endOfToday();
        return startDate && startDate > endDate
          ? { kind: 'range', message: this.message('sync-errors.range') }
          : undefined;
      });
    },
    {
      submission: {
        action: async f => {
          this.error.set('');
          try {
            const run = await lastValueFrom(
              this.service.synchronize(
                createPayload(toSyncExchangeRates(f().value()))
              )
            );
            this.dialogRef.close(run);
          } catch (err: unknown) {
            this.error.set(
              toServerErrors(
                err as ApiError,
                this.message('errors.unreachable')
              )
                .map(error => error.message)
                .join(' ')
            );
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  private message(key: string): string {
    return this.transloco.translate(`${I18N}.${key}`);
  }
}
