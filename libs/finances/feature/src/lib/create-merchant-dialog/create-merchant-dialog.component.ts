import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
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

export interface CreateMerchantDialogComponentData {
  entity: MerchantDto | null;
}

@Component({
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
  selector: 'create-merchant-dialog',
  templateUrl: './create-merchant-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateMerchantDialogComponent {
  private readonly service = inject(MerchantsApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data =
    inject<CreateMerchantDialogComponentData>(MAT_DIALOG_DATA);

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
    effect(() => {
      if (!this.data || !this.data.entity) {
        return;
      }
      this.formGroup.patchValue(this.data.entity);
    });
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
