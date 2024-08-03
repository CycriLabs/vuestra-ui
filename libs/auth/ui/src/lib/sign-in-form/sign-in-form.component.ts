import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
} from '@angular/core';
import {
  ReactiveFormsModule,
  UntypedFormBuilder,
  Validators,
} from '@angular/forms';
import { SignInData } from '@eam-js/auth/api';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AutofocusModule } from '@eam-js/components/autofocus';
import { LoadingButtonModule } from '@eam-js/components/loading-button';
import { NotificationModule } from '@eam-js/components/notification';

@Component({
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    AutofocusModule,
    LoadingButtonModule,
    NotificationModule,
  ],
  selector: 'sign-in-form',
  templateUrl: './sign-in-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInFormComponent {
  keepToken = input(false);
  loading = input(false);
  errorMessage = input('');

  signIn = output<SignInData>();

  form = this.formBuilder.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    keepToken: [false],
  });

  constructor(private readonly formBuilder: UntypedFormBuilder) {
    effect(() => {
      if (this.loading()) {
        this.form.disable();
      } else {
        this.form.enable();
      }
    });

    effect(() => {
      this.form.patchValue({ keepToken: this.keepToken() });
    });
  }

  onSubmit() {
    if (!this.form.valid) {
      return;
    }

    const { username, password, keepToken } = this.form.value;
    this.signIn.emit({ username, password, keepToken });
  }
}
