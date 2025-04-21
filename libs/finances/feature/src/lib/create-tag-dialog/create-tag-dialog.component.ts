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
import { NotificationComponent } from '@eam-js/components/notification';
import { HttpError } from '@eam-js/core/http';
import { createPayload, ProcessRequestDto } from '@eam-js/core/processes';
import { CreateTagDto, TagDto, UpdateTagDto } from '@eam-js/finances/api';
import { TagsApiService } from '@eam-js/finances/data-access';
import { Observable } from 'rxjs';

export interface CreateTagDialogComponentData {
  entity: TagDto | null;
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
    NotificationComponent,
  ],
  selector: 'create-tag-dialog',
  templateUrl: './create-tag-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateTagDialogComponent {
  #service = inject(TagsApiService);
  #dialogRef = inject(MatDialogRef<CreateTagDialogComponent>);
  #data = inject<CreateTagDialogComponentData>(MAT_DIALOG_DATA);

  formGroup = new FormGroup({
    name: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
    color: new FormControl<string>('', {
      validators: Validators.required,
      nonNullable: true,
    }),
  });

  mode = computed(() => (this.#data ? 'UPDATE' : 'CREATE'));
  error = signal('');

  constructor() {
    effect(() => {
      if (!this.#data || !this.#data.entity) {
        return;
      }
      this.formGroup.patchValue(this.#data.entity);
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
        ? (payload: ProcessRequestDto<CreateTagDto>) =>
            this.#service.create(payload)
        : (payload: ProcessRequestDto<UpdateTagDto>) =>
            this.#service.update(this.#data.entity!.id, payload);
    (serviceMethod(createPayload(payload)) as Observable<unknown>).subscribe({
      next: () => this.#dialogRef.close(true),
      error: (err: HttpError) => this.error.set(err.message),
    });
  }

  onCancel() {
    this.#dialogRef.close(false);
  }
}
