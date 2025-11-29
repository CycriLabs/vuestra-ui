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
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { AvatarComponent } from '@eam-js/components/avatar';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload, ProcessRequestDto } from '@eam-js/core/processes';
import {
  CreateMerchantDto,
  MerchantDto,
  UpdateMerchantDto,
} from '@eam-js/finances/api';
import { MerchantsApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { Observable } from 'rxjs';
import { getRandomHexColor } from '../utils';

export interface CreateMerchantDialogData {
  entity: MerchantDto | null;
}

@Component({
  selector: 'create-merchant-dialog',
  imports: [
    ReactiveFormsModule,
    MatButton,
    MatDialogModule,
    MatIcon,
    MatFormField,
    MatHint,
    MatInput,
    MatLabel,
    AvatarComponent,
    LoadingButtonDirective,
    NotificationComponent,
  ],
  template: `<form [formGroup]="formGroup" (ngSubmit)="onExecute()">
    <div mat-dialog-title>
      {{ mode() === 'CREATE' ? 'Create new merchant' : 'Update merchant' }}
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
          <mat-hint> Pick a short name for the merchant. </mat-hint>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Color</mat-label>
          <input formControlName="color" matInput type="color" />
          <mat-hint> Specify the color of your merchant. </mat-hint>
        </mat-form-field>

        <mat-form-field>
          <mat-label>Icon URL</mat-label>
          <input formControlName="iconUrl" matInput type="text" />
          <mat-hint> Specify the URL to an icon of the merchant. </mat-hint>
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
export class CreateMerchantDialog {
  private readonly service = inject(MerchantsApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data = inject<CreateMerchantDialogData>(MAT_DIALOG_DATA);

  protected readonly formGroup = new FormGroup({
    name: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    color: new FormControl<string>(getRandomHexColor(), {
      validators: Validators.required,
      nonNullable: true,
    }),
    iconUrl: new FormControl<string | undefined>(undefined, {
      nonNullable: true,
    }),
  });

  protected readonly mode = computed(() => (this.data ? 'UPDATE' : 'CREATE'));
  protected readonly loading = signal(false);
  protected readonly error = signal('');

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
        ? (payload: ProcessRequestDto<CreateMerchantDto>) =>
            this.service.create(payload)
        : (payload: ProcessRequestDto<UpdateMerchantDto>) =>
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
