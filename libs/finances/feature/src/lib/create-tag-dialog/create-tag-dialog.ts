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
import { CreateTagDto, TagDto, UpdateTagDto } from '@eam-js/finances/api';
import { TagsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { getRandomHexColor } from '../utils';

export interface CreateTagDialogData {
  entity: TagDto | null;
}

@Component({
  selector: 'create-tag-dialog',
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
      <div eamx-dialog-title icon="sell">
        {{
          t(
            mode() === 'CREATE'
              ? 'sec-tag-dialog.create-title'
              : 'sec-tag-dialog.edit-title'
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
            <eamx-hint>{{ t('sec-tag-dialog.name-hint') }}</eamx-hint>
          </eamx-form-field>

          <eamx-form-field>
            <label eamxLabel for="color">{{ t('dialog.color') }}</label>
            <input eamxInput type="color" [formField]="form.color" />
            <eamx-hint>{{ t('sec-tag-dialog.color-hint') }}</eamx-hint>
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
          <eamx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }}</eamx-icon>
          {{ t(mode() === 'CREATE' ? 'dialog.create' : 'dialog.update') }}
        </button>
      </div>
    </form>
  `,
})
export class CreateTagDialog {
  private readonly service = inject(TagsApiService);
  private readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  private readonly data = inject<CreateTagDialogData>(DIALOG_DATA);

  protected readonly model = signal({
    name: '',
    color: getRandomHexColor(),
  });

  protected readonly form = form(this.model, schemaPath => {
    required(schemaPath.name);
    required(schemaPath.color);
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
          ? (payload: ProcessRequestDto<CreateTagDto>) =>
              this.service.create(payload)
          : (payload: ProcessRequestDto<UpdateTagDto>) =>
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
