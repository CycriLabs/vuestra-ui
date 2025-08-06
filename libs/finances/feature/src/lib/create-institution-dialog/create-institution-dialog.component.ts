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

export interface CreateInstitutionDialogComponentData {
  entity: InstitutionDto | null;
}

@Component({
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
  selector: 'create-institution-dialog',
  templateUrl: './create-institution-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateInstitutionDialogComponent {
  private readonly service = inject(InstitutionsApiService);
  private readonly dialogRef = inject(MatDialogRef);
  private readonly data =
    inject<CreateInstitutionDialogComponentData>(MAT_DIALOG_DATA);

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
