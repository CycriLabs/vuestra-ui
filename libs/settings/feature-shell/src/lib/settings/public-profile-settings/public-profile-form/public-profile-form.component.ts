import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  booleanAttribute,
} from '@angular/core';
import {
  ReactiveFormsModule,
  UntypedFormControl,
  UntypedFormGroup,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { UserDto } from '@eam-js/users/api';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    LoadingButtonDirective,
  ],
  selector: 'public-profile-form',
  templateUrl: './public-profile-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicProfileFormComponent {
  @Input() set user(value: UserDto | null) {
    if (value) {
      this.formGroup.patchValue({
        id: value.id,
        fullName: value.fullName,
        location: value.location,
      });
    }
  }
  @Input({ transform: booleanAttribute }) loading = false;

  @Output() update = new EventEmitter<Partial<UserDto>>();

  formGroup = new UntypedFormGroup({
    id: new UntypedFormControl(-1),
    fullName: new UntypedFormControl('', Validators.maxLength(40)),
    location: new UntypedFormControl('', Validators.maxLength(40)),
  });

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.update.emit(this.formGroup.value);
  }
}
