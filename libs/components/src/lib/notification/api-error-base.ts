import { computed, Directive, input } from '@angular/core';
import {
  ApiError,
  CreateMutationResult,
  CreateQueryResult,
} from '@eam-js/core/http';

@Directive()
export class ApiErrorBase {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly query = input<CreateQueryResult<any>>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly mutation = input<CreateMutationResult<any, ApiError, any>>();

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
  protected readonly error = computed<ApiError | null>(() => {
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
