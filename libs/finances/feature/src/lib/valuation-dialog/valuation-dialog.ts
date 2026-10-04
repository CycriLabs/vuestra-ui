import { Component, computed, inject, signal } from '@angular/core';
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
import { NotificationBox } from '@eam-js/components/notification';
import { Textarea } from '@eam-js/components/textarea';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { format, parse } from '@eam-js/core/time';
import {
  AccountDto,
  AccountTypeTraits,
  ValuationDto,
} from '@eam-js/finances/api';
import { ValuationsApiService } from '@eam-js/finances/data-access';
import { lastValueFrom, Observable } from 'rxjs';

export interface ValuationDialogData {
  account: AccountDto;
  /** Valuation to edit; a new current value is created if missing. */
  entity?: ValuationDto | null;
}

const DATE_FORMAT = 'yyyy-MM-dd';

/**
 * Records the value of an account at a date, e.g. the estimated value of a
 * property, or edits an existing valuation.
 */
@Component({
  selector: 'valuation-dialog',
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
    Textarea,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-valuations'"
      [formRoot]="form"
    >
      <div eamx-dialog-title [icon]="entity ? 'edit' : 'sell'">
        {{
          t(entity ? 'update-title' : 'create-title', {
            name: data.account.name,
          })
        }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="valuation-amount">
                {{ t('amount') }} ({{ data.account.currency }})
              </label>
              <input
                eamxInput
                id="valuation-amount"
                step=".01"
                type="number"
                [formField]="form.amount"
              />
              <eamx-hint>
                {{ t(liability() ? 'amount-hint-liability' : 'amount-hint') }}
              </eamx-hint>
            </eamx-form-field>

            <eamx-form-field>
              <label eamxLabel for="valuation-date">{{ t('date') }}</label>
              <input
                eamxInput
                id="valuation-date"
                [formField]="form.date"
                [matDatepicker]="datepicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
              <mat-datepicker #datepicker />
            </eamx-form-field>
          </div>

          <eamx-form-field>
            <label eamxLabel for="valuation-name">{{ t('name') }}</label>
            <input
              eamxInput
              id="valuation-name"
              type="text"
              [formField]="form.name"
              [placeholder]="t('name-placeholder')"
            />
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="valuation-notes">{{ t('notes') }}</label>
            <textarea
              eamxTextarea
              id="valuation-notes"
              rows="2"
              [formField]="form.notes"
            ></textarea>
          </eamx-form-field>
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="form().submitting()"
          (click)="dialogRef.close(false)"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <eamx-icon>check</eamx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class ValuationDialog {
  private readonly service = inject(ValuationsApiService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<ValuationDialogData>(DIALOG_DATA);
  protected readonly entity = this.data.entity ?? null;

  readonly error = signal('');

  protected readonly liability = computed(
    () =>
      AccountTypeTraits[this.data.account.type].classification === 'LIABILITY'
  );

  protected readonly model = signal({
    date: this.entity
      ? parse(this.entity.date, DATE_FORMAT, new Date())
      : new Date(),
    amount: this.entity?.amount ?? this.data.account.balance,
    name: this.entity?.name ?? '',
    notes: this.entity?.notes ?? '',
  });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.date);
      required(schemaPath.amount);
    },
    {
      submission: {
        action: async f => {
          try {
            await lastValueFrom(this.save(f().value()));
            this.dialogRef.close(true);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  private save(model: ReturnType<typeof this.model>): Observable<unknown> {
    const payload = {
      date: format(model.date, DATE_FORMAT),
      amount: model.amount,
      name: model.name.trim() || null,
      notes: model.notes.trim() || null,
    };
    const accountId = this.data.account.id;
    return this.entity
      ? this.service.update(accountId, this.entity.id, createPayload(payload))
      : this.service.create(accountId, createPayload(payload));
  }
}
