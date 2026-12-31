import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
import { createPayload, ProcessRequestDto } from '@vuestra/backend/api';
import { Avatar } from '@vuestra/components/avatar';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  CreateInstitutionDto,
  InstitutionDto,
  type InstitutionType,
  InstitutionTypes,
  UpdateInstitutionDto,
} from '@vuestra/finances/api';
import { InstitutionsApiService } from '@vuestra/finances/data-access';
import { indicate } from '@vuestra/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { getRandomHexColor, injectTranslatedOptions } from '../utils';

export interface CreateInstitutionDialogData {
  entity: InstitutionDto | null;
}

@Component({
  selector: 'create-institution-dialog',
  imports: [
    TranslocoDirective,
    FormField,
    Avatar,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    ApiErrorBox,
    Select,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances'" (submit)="onExecute($event)">
      <div icon="apartment" vx-dialog-title>
        {{
          t(
            mode() === 'CREATE'
              ? 'sec-institution-dialog.create-title'
              : 'sec-institution-dialog.edit-title'
          )
        }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }

          <vx-avatar
            class="text-center"
            shape="circle"
            shortLabel="true"
            [color]="model().color"
            [image]="model().iconUrl"
            [label]="model().name"
          />

          <vx-form-field>
            <label for="name" vxLabel>{{ t('dialog.name') }}</label>
            <input type="text" vxInput [formField]="form.name" />
            <vx-hint>{{ t('sec-institution-dialog.name-hint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="color" vxLabel>{{ t('dialog.color') }}</label>
            <input type="color" vxInput [formField]="form.color" />
            <vx-hint>{{ t('sec-institution-dialog.color-hint') }}</vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="type" vxLabel>
              {{ t('sec-institution-dialog.type') }}
            </label>
            <vx-select
              bindValue="value"
              id="type"
              [formField]="form.type"
              [items]="typeOptions()"
              [placeholder]="t('sec-institution-dialog.type')"
            />
          </vx-form-field>

          <vx-form-field>
            <label for="iconUrl" vxLabel>{{ t('dialog.icon-url') }}</label>
            <input type="text" vxInput [formField]="form.iconUrl" />
            <vx-hint>
              {{ t('sec-institution-dialog.icon-url-hint') }}
            </vx-hint>
          </vx-form-field>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          {{ t('dialog.cancel') }}
        </button>
        <button type="submit" vx-button [loading]="loading()">
          <vx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </vx-icon>
          {{ t(mode() === 'CREATE' ? 'dialog.create' : 'dialog.update') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateInstitutionDialog {
  private readonly service = inject(InstitutionsApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateInstitutionDialogData>(DIALOG_DATA);

  readonly typeOptions = injectTranslatedOptions(
    InstitutionTypes,
    'finances.institution-types'
  );

  protected readonly model = signal({
    name: '',
    color: getRandomHexColor(),
    type: 'DEPOSITORY' as InstitutionType,
    iconUrl: '',
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.name);
    required(schemaPath.color);
    required(schemaPath.type);
  });

  readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal<ApiError | null>(null);

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }
    const { name, color, type, iconUrl } = this.data.entity;
    // the backend leaves out an unset icon URL, but the form needs the field
    this.model.set({ name, color, type, iconUrl: iconUrl ?? '' });
  }

  onExecute(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const payload = f().value();

      const serviceMethod =
        this.mode() === 'CREATE'
          ? (payload: ProcessRequestDto<CreateInstitutionDto>) =>
              this.service.create(payload)
          : (payload: ProcessRequestDto<UpdateInstitutionDto>) =>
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
        this.error.set(err as ApiError);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
