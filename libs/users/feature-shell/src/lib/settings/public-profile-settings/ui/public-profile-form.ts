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
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'public-profile-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDividerModule,
    MatFormFieldModule,
    MatInputModule,
    TranslocoDirective,
    LoadingButtonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <form [formGroup]="formGroup" (ngSubmit)="onSubmit()">
        <mat-form-field class="w-full">
          <mat-label>{{ t('name') }}</mat-label>
          <input formControlName="fullName" matInput />
        </mat-form-field>

        <mat-form-field class="w-full">
          <mat-label>{{ t('location') }}</mat-label>
          <input formControlName="location" matInput />
        </mat-form-field>

        <div class="text-end">
          <button mat-raised-button type="submit" [loading]="loading()">
            {{ t('update') }}
          </button>
        </div>
      </form>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicProfileForm {
  readonly user = input<UserDto | null>(null);
  readonly loading = input<boolean>(false);

  readonly update = output<Partial<UserDto>>();

  readonly formGroup = new UntypedFormGroup({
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
