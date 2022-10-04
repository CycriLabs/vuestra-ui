import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { SignInData } from '@eam-js/auth/api';

@Component({
  selector: 'sign-in-form',
  templateUrl: './sign-in-form.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignInFormComponent {
  @Input()
  set keepToken(keepToken: boolean) {
    this.form.patchValue({ keepToken });
  }

  @Input()
  set loading(isLoading: boolean) {
    if (isLoading) {
      this.form.disable();
    } else {
      this.form.enable();
    }
    this._loading = isLoading;
  }

  get loading() {
    return this._loading;
  }

  private _loading = false;

  @Input() errorMessage = '';

  @Output() signIn = new EventEmitter<SignInData>();

  form = this.formBuilder.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
    keepToken: [false],
  });

  constructor(private readonly formBuilder: UntypedFormBuilder) {}

  onSubmit() {
    if (!this.form.valid) {
      return;
    }

    const { username, password, keepToken } = this.form.value;
    this.signIn.emit({ username, password, keepToken });
  }
}
