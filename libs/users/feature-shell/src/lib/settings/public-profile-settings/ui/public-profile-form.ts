import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { FormField, form, maxLength, submit } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { UserDto } from '@eam-js/users/api';

@Component({
  selector: 'public-profile-form',
  imports: [
    FormField,
    TranslocoDirective,
    Button,
    FormFieldImports,
    Input,
    LoadingButtonDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secProfile'">
      <form class="flex flex-col gap-2" (submit)="onSubmit($event)">
        <vx-form-field>
          <label for="fullName" vxLabel>{{ t('name') }}</label>
          <input id="fullName" vxInput [formField]="form.fullName" />
        </vx-form-field>

        <vx-form-field>
          <label for="location" vxLabel>{{ t('location') }}</label>
          <input id="location" vxInput [formField]="form.location" />
        </vx-form-field>

        <div class="text-end">
          <button
            type="submit"
            vx-button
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
