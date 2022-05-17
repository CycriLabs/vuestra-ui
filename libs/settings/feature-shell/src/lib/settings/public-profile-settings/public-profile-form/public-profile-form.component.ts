import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { UserDto } from '@eam-js/users/api';

@Component({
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
  @Input() loading = false;

  @Output() update = new EventEmitter<Partial<UserDto>>();

  formGroup = new FormGroup({
    id: new FormControl(-1),
    fullName: new FormControl('', Validators.maxLength(40)),
    location: new FormControl('', Validators.maxLength(40)),
  });

  onSubmit() {
    if (this.formGroup.invalid) {
      this.formGroup.markAllAsTouched();
      return;
    }
    this.update.emit(this.formGroup.value);
  }
}
