import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import {
  FormField as SignalFormField,
  form,
  maxLength,
  submit,
} from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { FormField, Label } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'public-profile-form',
  imports: [
    SignalFormField,
    TranslocoDirective,
    Button,
    FormField,
    Label,
    Input,
    LoadingButtonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <form class="flex flex-col gap-2" (submit)="onSubmit($event)">
        <eamx-form-field>
          <label eamxLabel for="fullName">{{ t('name') }}</label>
          <input eamxInput id="fullName" [formField]="form.fullName" />
        </eamx-form-field>

        <eamx-form-field>
          <label eamxLabel for="location">{{ t('location') }}</label>
          <input eamxInput id="location" [formField]="form.location" />
        </eamx-form-field>

        <div class="text-end">
          <button
            eamx-button
            type="submit"
            [disabled]="form().invalid() || form().submitting()"
            [loading]="form().valid() && form().submitting()"
          >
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

  readonly update = output<Partial<UserDto>>();

  protected readonly model = linkedSignal({
    source: this.user,
    computation: source => ({
      fullName: source?.fullName ?? '',
      location: source?.location ?? '',
    }),
  });

  protected readonly form = form(this.model, schemaPath => {
    maxLength(schemaPath.fullName, 40, {
      message: 'The full name cannot be more than 40 characters',
    });
    maxLength(schemaPath.location, 40, {
      message: 'The location cannot be more than 40 characters',
    });
  });

  onSubmit(event: Event) {
    event.preventDefault();

    submit(this.form, async f => {
      const value = f().value();

      this.update.emit({
        id: this.user()?.id,
        ...value,
      });
    });
  }
}
