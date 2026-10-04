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
import { Select } from '@eam-js/components/select';
import { ApiError } from '@eam-js/core/http';
import {
  CreateInstitutionDto,
  InstitutionDto,
  type InstitutionType,
  InstitutionTypes,
  InstitutionTypeNames,
  UpdateInstitutionDto,
} from '@eam-js/finances/api';
import { InstitutionsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { getRandomHexColor } from '../utils';

export interface CreateInstitutionDialogData {
  entity: InstitutionDto | null;
}

@Component({
  selector: 'create-institution-dialog',
  imports: [
    FormField,
    Avatar,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    Select,
  ],
  template: `
    <form (submit)="onExecute($event)">
      <div eamx-dialog-title icon="apartment">
        {{
          mode() === 'CREATE' ? 'Create new institution' : 'Update institution'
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
            <label eamxLabel for="name">Name</label>
            <input eamxInput type="text" [formField]="form.name" />
            <eamx-hint> Pick a short name for the institution. </eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="color">Color</label>
            <input eamxInput type="color" [formField]="form.color" />
            <eamx-hint> Specify the color of your institution. </eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="type">Institution Type</label>
            <eamx-select
              bindValue="value"
              id="type"
              placeholder="Institution Type"
              [formField]="form.type"
              [items]="typeOptions"
            />
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="iconUrl">Icon URL</label>
            <input eamxInput type="text" [formField]="form.iconUrl" />
            <eamx-hint>
              Specify the URL to an icon of the institution.
            </eamx-hint>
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
          Cancel
        </button>
        <button eamx-button type="submit" [loading]="loading()">
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </eamx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
})
export class CreateInstitutionDialog {
  private readonly service = inject(InstitutionsApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateInstitutionDialogData>(DIALOG_DATA);

  readonly typeOptions = InstitutionTypes.map(type => ({
    value: type,
    label: InstitutionTypeNames[type],
  }));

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
  readonly error = signal('');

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
        this.error.set((err as ApiError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
