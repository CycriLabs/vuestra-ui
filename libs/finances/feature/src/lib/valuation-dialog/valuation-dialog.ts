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
      <div vx-dialog-title [icon]="entity ? 'edit' : 'sell'">
        {{
          t(entity ? 'update-title' : 'create-title', {
            name: data.account.name,
          })
        }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="valuation-amount" vxLabel>
                {{ t('amount') }} ({{ data.account.currency }})
              </label>
              <input
                id="valuation-amount"
                step=".01"
                type="number"
                vxInput
                [formField]="form.amount"
              />
              <vx-hint>
                {{ t(liability() ? 'amount-hint-liability' : 'amount-hint') }}
              </vx-hint>
            </vx-form-field>

            <vx-form-field>
              <label for="valuation-date" vxLabel>{{ t('date') }}</label>
              <input
                id="valuation-date"
                vxInput
                [formField]="form.date"
                [matDatepicker]="datepicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
              <mat-datepicker #datepicker />
            </vx-form-field>
          </div>

          <vx-form-field>
            <label for="valuation-name" vxLabel>{{ t('name') }}</label>
            <input
              id="valuation-name"
              type="text"
              vxInput
              [formField]="form.name"
              [placeholder]="t('name-placeholder')"
            />
          </vx-form-field>

          <vx-form-field>
            <label for="valuation-notes" vxLabel>{{ t('notes') }}</label>
            <textarea
              id="valuation-notes"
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
          <vx-icon>check</vx-icon>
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
