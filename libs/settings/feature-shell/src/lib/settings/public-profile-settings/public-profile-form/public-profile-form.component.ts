import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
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
  user = input<UserDto | null>(null);
  loading = input<boolean>(false);

  update = output<Partial<UserDto>>();

  formGroup = new UntypedFormGroup({
    id: new UntypedFormControl(-1),
    fullName: new UntypedFormControl('', Validators.maxLength(40)),
    location: new UntypedFormControl('', Validators.maxLength(40)),
  });

  constructor() {
    effect(() => {
      const user = this.user();
      if (user) {
        this.formGroup.patchValue({
          id: user.id,
          fullName: user.fullName,
          location: user.location,
        });
      }
    });
  }

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.update.emit(this.formGroup.value);
  }
}
