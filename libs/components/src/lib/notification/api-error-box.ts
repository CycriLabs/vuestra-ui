import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { CreateMutationResult, CreateQueryResult } from '@eam-js/core/http';
import { NotificationComponent } from './notification.component';

@Component({
  selector: 'eamx-api-error-box',
  imports: [NotificationComponent],
  template: `
    @if (error(); as error) {
      <eamx-notification type="error">
        <div>{{ error.message }}</div>
        @if (error?.errors?.length > 0) {
          <div class="mt-2">
            <strong>Details:</strong>
            <ul>
              @for (detail of error.errors; track $index) {
                <li>{{ detail.errorCode }}: {{ detail.detail }}</li>
              }
            </ul>
          </div>
        }
      </eamx-notification>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['notification.component.scss'],
  host: { class: 'd-block' },
})
export class ApiErrorBox {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly query = input<CreateQueryResult<any, any>>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly mutation = input<CreateMutationResult<any, any, any, any>>();

  protected readonly hasError = computed(() => {
    const query = this.query();
    if (query) {
      return query.isError();
    }
    const mutation = this.mutation();
    if (mutation) {
      return mutation.isError();
    }
    return false;
  });
  protected readonly error = computed(() => {
    const hasError = this.hasError();
    if (hasError) {
      const query = this.query();
      if (query) {
        return query.error();
      }
      const mutation = this.mutation();
      if (mutation) {
        return mutation.error();
      }
    }
    return null;
  });
}
