import { DatePicker } from '@vuestra/components/date-picker';
import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SelectLabelDef, SelectOptionDef } from '@vuestra/components/select';
import { Textarea } from '@vuestra/components/textarea';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { AccountDto } from '@vuestra/finances/api';
import {
  AccountsApiService,
  TransfersApiService,
} from '@vuestra/finances/data-access';
import { AccountOption } from '@vuestra/finances/ui';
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
    DatePicker,
    FormField,
    FormRoot,
    Button,
    CollectionSelectComponent,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    ApiErrorBox,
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
      <div icon="swap_horiz" vx-dialog-title>{{ t('create-title') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }

          <div class="grid grid-cols-[1fr_auto_1fr] items-start gap-x-2">
            <vx-form-field>
              <label for="transfer-from" vxLabel>{{ t('from') }}</label>
              <vx-collection-select
                id="transfer-from"
                [dataLoader]="accountLoader"
                [formField]="form.from"
                [placeholder]="t('select-account')"
              >
                <ng-template let-item vxSelectLabel>
                  <account-option [account]="item" />
                </ng-template>
                <ng-template let-item vxSelectOption>
                  <account-option [account]="item" />
                </ng-template>
              </vx-collection-select>
            </vx-form-field>

            <button
              class="mt-6"
              size="icon"
              type="button"
              variant="outline"
              vx-button
              [attr.aria-label]="t('swap')"
              (click)="swap()"
            >
              <vx-icon>swap_horiz</vx-icon>
            </button>

            <vx-form-field>
              <label for="transfer-to" vxLabel>{{ t('to') }}</label>
              <vx-collection-select
                id="transfer-to"
                [dataLoader]="accountLoader"
                [formField]="form.to"
                [placeholder]="t('select-account')"
              >
                <ng-template let-item vxSelectLabel>
                  <account-option [account]="item" />
                </ng-template>
                <ng-template let-item vxSelectOption>
                  <account-option [account]="item" />
                </ng-template>
              </vx-collection-select>
            </vx-form-field>
          </div>

          @if (kindHint(); as hint) {
            <span class="text-muted-foreground text-xs">{{ t(hint) }}</span>
          }

          <div class="grid grid-cols-2 gap-x-3 gap-y-2">
            <vx-form-field>
              <label for="transfer-amount" vxLabel>
                {{ t('amount') }}
                @if (model().from; as from) {
                  ({{ from.currency }})
                }
              </label>
              <input
                id="transfer-amount"
                step=".01"
                type="number"
                vxInput
                [formField]="form.amount"
              />
            </vx-form-field>

            @if (!form.toAmount().hidden()) {
              <vx-form-field>
                <label for="transfer-to-amount" vxLabel>
                  {{ t('to-amount', { currency: model().to?.currency }) }}
                </label>
                <input
                  id="transfer-to-amount"
                  step=".01"
                  type="number"
                  vxInput
                  [formField]="form.toAmount"
                />
                <vx-hint>{{ t('to-amount-hint') }}</vx-hint>
              </vx-form-field>
            }

            <vx-form-field>
              <label for="transfer-date" vxLabel>{{ t('date') }}</label>
              <vx-date-picker id="transfer-date" [formField]="form.issueDate" />
            </vx-form-field>
          </div>

          <vx-form-field>
            <label for="transfer-description" vxLabel>
              {{ t('description') }}
            </label>
            <input
              id="transfer-description"
              type="text"
              vxInput
              [formField]="form.description"
              [placeholder]="defaultDescription()"
            />
            <vx-hint>{{ t('description-hint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="transfer-notes" vxLabel>{{ t('notes') }}</label>
            <textarea
              id="transfer-notes"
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
          <vx-icon>swap_horiz</vx-icon>
          {{ t('create') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateTransferDialog {
  private readonly accountsService = inject(AccountsApiService);
  private readonly service = inject(TransfersApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<CreateTransferDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  readonly error = signal<ApiError | null>(null);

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
            this.error.set(err as ApiError);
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
