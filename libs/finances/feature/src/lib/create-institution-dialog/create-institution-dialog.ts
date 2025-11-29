import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { AvatarComponent } from '@eam-js/components/avatar';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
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
import { Observable } from 'rxjs';
import { getRandomHexColor } from '../utils';

export interface CreateInstitutionDialogData {
  entity: InstitutionDto | null;
}

@Component({
  selector: 'create-institution-dialog',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    AvatarComponent,
    LoadingButtonDirective,
    NotificationComponent,
    SelectComponent,
  ],
  template: `<form [formGroup]="formGroup" (ngSubmit)="onExecute()">
    <div mat-dialog-title>
      {{
        mode() === 'CREATE' ? 'Create new institution' : 'Update institution'
      }}
    </div>

    <div mat-dialog-content>
      <div class="flex flex-col gap-2">
        @if (error()) {
          <eamx-notification type="error">
            {{ error() }}
          </eamx-notification>
        }

        <eamx-avatar
          class="text-center"
          shape="circle"
          shortLabel="true"
          [color]="formGroup.controls.color.value"
          [label]="formGroup.controls.name.value"
        />

        <mat-form-field>
          <mat-label>Name</mat-label>
          <input formControlName="name" matInput type="text" />
          <mat-hint> Pick a short name for the institution. </mat-hint>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Color</mat-label>
          <input formControlName="color" matInput type="color" />
          <mat-hint> Specify the color of your institution. </mat-hint>
        </mat-form-field>

        <eamx-select
          bindValue="value"
          formControlName="type"
          placeholder="Institution Type"
          [items]="typeOptions"
        />

        <mat-form-field>
          <mat-label>Icon URL</mat-label>
          <input formControlName="iconUrl" matInput type="text" />
          <mat-hint> Specify the URL to an icon of the institution. </mat-hint>
        </mat-form-field>
      </div>
    </div>

    <div mat-dialog-actions>
      <button mat-stroked-button type="button" (click)="onCancel()">
        Cancel
      </button>
      <button mat-raised-button type="submit" [loading]="loading()">
        <mat-icon>{{ mode() === 'CREATE' ? 'add' : 'edit' }} </mat-icon>
        {{ mode() === 'CREATE' ? 'Create' : 'Update' }}
      </button>
    </div>
  </form> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateInstitutionDialog {
  private readonly service = inject(InstitutionsApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateInstitutionDialogData>(MAT_DIALOG_DATA);

  readonly typeOptions = Object.values(InstitutionType).map(type => ({
    value: type,
    label: InstitutionTypeNames[type],
  }));

  readonly formGroup = new FormGroup({
    name: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    color: new FormControl<string>(getRandomHexColor(), {
      validators: Validators.required,
      nonNullable: true,
    }),
    type: new FormControl<InstitutionType>(InstitutionType.DEPOSITORY, {
      validators: Validators.required,
      nonNullable: true,
    }),
    iconUrl: new FormControl<string | undefined>(undefined, {
      nonNullable: true,
    }),
  });

  readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    if (!this.data || !this.data.entity) {
      return;
    }
    this.formGroup.patchValue(this.data.entity);
  }

  onExecute() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }

    const { ...payload } = this.formGroup.getRawValue();

    const serviceMethod =
      this.mode() === 'CREATE'
        ? (payload: ProcessRequestDto<CreateInstitutionDto>) =>
            this.service.create(payload)
        : (payload: ProcessRequestDto<UpdateInstitutionDto>) =>
            this.service.update(this.data.entity!.id, payload);
    (serviceMethod(createPayload(payload)) as Observable<unknown>)
      .pipe(indicate(this.loading.set))
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: (err: HttpError) => this.error.set(err.message),
      });
  }

  onCancel() {
    this.dialogRef.close(false);
  }
}
