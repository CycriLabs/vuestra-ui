import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { form, FormField, required, submit } from '@angular/forms/signals';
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
import { SelectComponent } from '@eam-js/components/select';
import { HttpError } from '@eam-js/core/http';
import { createPayload, ProcessRequestDto } from '@eam-js/core/processes';
import {
  CreateInstitutionDto,
  InstitutionDto,
  InstitutionType,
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
    SelectComponent,
  ],
  template: `
    <form (submit)="onExecute($event)">
      <div vx-dialog-title>
        {{
          mode() === 'CREATE' ? 'Create new institution' : 'Update institution'
        }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-2">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }

          <vx-avatar
            class="text-center"
            shape="circle"
            shortLabel="true"
            [color]="model().color"
            [label]="model().name"
          />

          <vx-form-field>
            <label for="name" vxLabel>Name</label>
            <input type="text" vxInput [formField]="form.name" />
            <vx-hint> Pick a short name for the institution. </vx-hint>
          </vx-form-field>

          <vx-form-field>
            <label for="color" vxLabel>Color</label>
            <input type="color" vxInput [formField]="form.color" />
            <vx-hint> Specify the color of your institution. </vx-hint>
          </vx-form-field>

          <vx-select
            bindValue="value"
            placeholder="Institution Type"
            [formField]="form.type"
            [items]="typeOptions"
          />

          <vx-form-field>
            <label for="iconUrl" vxLabel>Icon URL</label>
            <input type="text" vxInput [formField]="form.iconUrl" />
            <vx-hint> Specify the URL to an icon of the institution. </vx-hint>
          </vx-form-field>
        </div>
      </div>

      <div vx-dialog-actions>
        <button type="button" variant="outline" vx-button (click)="onCancel()">
          Cancel
        </button>
        <button type="submit" vx-button [loading]="loading()">
          <vx-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </vx-icon>
          {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
        </button>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateInstitutionDialog {
  private readonly service = inject(InstitutionsApiService);
  private readonly dialogRef = inject(DialogRef);
  private readonly data = inject<CreateInstitutionDialogData>(DIALOG_DATA);

  readonly typeOptions = Object.values(InstitutionType).map(type => ({
    value: type,
    label: InstitutionTypeNames[type],
  }));

  protected readonly model = signal({
    name: '',
    color: getRandomHexColor(),
    type: InstitutionType.DEPOSITORY,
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
        this.error.set((err as HttpError).message);
        return;
      }
    });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
