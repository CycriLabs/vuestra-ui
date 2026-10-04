import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { createPayload, ProcessRequestDto } from '@eam-js/backend/api';
import { Avatar } from '@eam-js/components/avatar';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import {
  CreateMerchantDto,
  MerchantDto,
  UpdateMerchantDto,
} from '@eam-js/finances/api';
import { MerchantsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { getRandomHexColor } from '../utils';

export interface CreateMerchantDialogData {
  entity: MerchantDto | null;
}

@Component({
  selector: 'create-merchant-dialog',
  imports: [
    TranslocoDirective,
    Avatar,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    FormField,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onExecute($event)">
      <div eamx-dialog-title icon="point_of_sale">
        {{
          t(
            mode() === 'CREATE'
              ? 'sec-merchant-dialog.create-title'
              : 'sec-merchant-dialog.edit-title'
          )
        }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <eamx-avatar
            class="text-center"
            shape="circle"
            shortLabel="true"
            [color]="model().color"
            [label]="model().name"
          />

          <eamx-form-field>
            <label eamxLabel for="name">{{ t('dialog.name') }}</label>
            <input eamxInput type="text" [formField]="form.name" />
            <eamx-hint>{{ t('sec-merchant-dialog.name-hint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="color">{{ t('dialog.color') }}</label>
            <input eamxInput type="color" [formField]="form.color" />
            <eamx-hint>{{ t('sec-merchant-dialog.color-hint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="iconUrl">{{ t('dialog.icon-url') }}</label>
            <input eamxInput type="text" [formField]="form.iconUrl" />
            <eamx-hint>{{ t('sec-merchant-dialog.icon-url-hint') }}</eamx-hint>
          </eamx-form-field>
        </div>
      </div>

      <div eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          (click)="onCancel()"
        >
          {{ t('dialog.cancel') }}
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </eamx-icon>
          {{ t(mode() === 'CREATE' ? 'dialog.create' : 'dialog.update') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateMerchantDialog {
  private readonly service = inject(MerchantsApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateMerchantDialogData>(DIALOG_DATA);

  protected readonly model = signal({
    name: '',
    color: getRandomHexColor(),
    iconUrl: '',
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.name);
    required(schemaPath.color);
  });

  protected readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  protected readonly loading = signal(false);
  protected readonly error = signal('');

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }
    this.model.set({ ...this.data.entity });
  }

  onExecute(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const payload = f().value();

      const serviceMethod =
        this.mode() === 'CREATE'
          ? (payload: ProcessRequestDto<CreateMerchantDto>) =>
              this.service.create(payload)
          : (payload: ProcessRequestDto<UpdateMerchantDto>) =>
              this.service.update(this.data.entity!.id, payload);

      try {
        await lastValueFrom(
          (
            serviceMethod(
              createPayload({
                ...payload,
              })
            ) as Observable<unknown>
          ).pipe(indicate(this.loading.set))
        );
        this.dialogRef.close(true);
      } catch (err: unknown) {
        this.error.set((err as ApiError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
