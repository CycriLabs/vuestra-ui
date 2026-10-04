import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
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
import { SelectLabelDef, SelectOptionDef } from '@eam-js/components/select';
import { Textarea } from '@eam-js/components/textarea';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { AccountDto } from '@eam-js/finances/api';
import {
  AccountsApiService,
  TransfersApiService,
} from '@eam-js/finances/data-access';
import { AccountOption } from '@eam-js/finances/ui';
import { lastValueFrom } from 'rxjs';
import {
  defaultTransferDescription,
  toTransferModel,
  toTransferPayload,
  transferKindHint,
  TransferModel,
  transferSchema,
} from './transfer-model';

export interface CreateTransferDialogData {
  /** Account the money is taken from, if known. */
  from?: AccountDto | null;
}

/**
 * Moves money between two accounts. The backend creates both legs and links
 * them as a confirmed transfer.
 */
@Component({
  selector: 'create-transfer-dialog',
  imports: [
    MatDatepickerModule,
    FormField,
    FormRoot,
    Button,
    CollectionSelectComponent,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    SelectLabelDef,
    SelectOptionDef,
    Textarea,
    TranslocoDirective,
    AccountOption,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'finances.sec-transfers'"
      [formRoot]="form"
    >
      <div eamx-dialog-title icon="swap_horiz">{{ t('create-title') }}</div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <div class="grid grid-cols-[1fr_auto_1fr] items-start gap-x-2">
            <eamx-form-field>
              <label eamxLabel for="transfer-from">{{ t('from') }}</label>
              <eamx-collection-select
                id="transfer-from"
                [dataLoader]="accountLoader"
                [formField]="form.from"
                [placeholder]="t('select-account')"
              >
                <ng-template eamxSelectLabel let-item>
                  <account-option [account]="item" />
                </ng-template>
                <ng-template eamxSelectOption let-item>
                  <account-option [account]="item" />
                </ng-template>
              </eamx-collection-select>
            </eamx-form-field>

            <button
              class="mt-6"
              eamx-button
              size="icon"
              type="button"
              variant="outline"
              [attr.aria-label]="t('swap')"
              (click)="swap()"
            >
              <eamx-icon>swap_horiz</eamx-icon>
            </button>

            <eamx-form-field>
              <label eamxLabel for="transfer-to">{{ t('to') }}</label>
              <eamx-collection-select
                id="transfer-to"
                [dataLoader]="accountLoader"
                [formField]="form.to"
                [placeholder]="t('select-account')"
              >
                <ng-template eamxSelectLabel let-item>
                  <account-option [account]="item" />
                </ng-template>
                <ng-template eamxSelectOption let-item>
                  <account-option [account]="item" />
                </ng-template>
              </eamx-collection-select>
            </eamx-form-field>
          </div>

          @if (kindHint(); as hint) {
            <span class="eamx-text-muted-xs">{{ t(hint) }}</span>
          }

          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <eamx-form-field>
              <label eamxLabel for="transfer-amount">
                {{ t('amount') }}
                @if (model().from; as from) {
                  ({{ from.currency }})
                }
              </label>
              <input
                eamxInput
                id="transfer-amount"
                step=".01"
                type="number"
                [formField]="form.amount"
              />
            </eamx-form-field>

            @if (!form.toAmount().hidden()) {
              <eamx-form-field>
                <label eamxLabel for="transfer-to-amount">
                  {{ t('to-amount', { currency: model().to?.currency }) }}
                </label>
                <input
                  eamxInput
                  id="transfer-to-amount"
                  step=".01"
                  type="number"
                  [formField]="form.toAmount"
                />
                <eamx-hint>{{ t('to-amount-hint') }}</eamx-hint>
              </eamx-form-field>
            }

            <eamx-form-field>
              <label eamxLabel for="transfer-date">{{ t('date') }}</label>
              <input
                eamxInput
                id="transfer-date"
                [formField]="form.issueDate"
                [matDatepicker]="datepicker"
              />
              <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
              <mat-datepicker #datepicker />
            </eamx-form-field>
          </div>

          <eamx-form-field>
            <label eamxLabel for="transfer-description">
              {{ t('description') }}
            </label>
            <input
              eamxInput
              id="transfer-description"
              type="text"
              [formField]="form.description"
              [placeholder]="defaultDescription()"
            />
            <eamx-hint>{{ t('description-hint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="transfer-notes">{{ t('notes') }}</label>
            <textarea
              eamxTextarea
              id="transfer-notes"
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
          <eamx-icon>swap_horiz</eamx-icon>
          {{ t('create') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
})
export class CreateTransferDialog {
  private readonly accountsService = inject(AccountsApiService);
  private readonly service = inject(TransfersApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<CreateTransferDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  readonly error = signal('');

  protected readonly accountLoader: DataLoader<AccountDto> = params =>
    this.accountsService.read(params);

  protected readonly model = signal<TransferModel>(
    toTransferModel(this.data?.from ?? null)
  );

  protected readonly form = form(
    this.model,
    transferSchema(() =>
      this.transloco.translate('finances.sec-transfers.same-account')
    ),
    {
      submission: {
        action: async f => {
          const model = f().value();
          if (!model.from || !model.to) {
            return;
          }
          try {
            await lastValueFrom(
              this.service.create(
                createPayload(toTransferPayload(model.from, model.to, model))
              )
            );
            this.dialogRef.close(true);
          } catch (err: unknown) {
            this.error.set((err as ApiError).message);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  protected readonly defaultDescription = computed(() =>
    defaultTransferDescription(this.model().from, this.model().to)
  );
  protected readonly kindHint = computed(() =>
    transferKindHint(this.model().to)
  );

  swap() {
    this.model.update(model => ({
      ...model,
      from: model.to,
      to: model.from,
    }));
  }
}
