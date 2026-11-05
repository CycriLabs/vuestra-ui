import { computed, Directive, input } from '@angular/core';
import {
  ApiError,
  CreateMutationResult,
  CreateQueryResult,
} from '@vuestra/core/http';

@Directive()
export class ApiErrorBase {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly query = input<CreateQueryResult<any>>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  readonly mutation = input<CreateMutationResult<any, ApiError, any>>();
  /** An error to show directly, e.g. in presentational components. */
  readonly apiError = input<ApiError | null>();

  protected readonly hasError = computed(() => {
    if (this.apiError()) {
      return true;
    }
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
      const apiError = this.apiError();
      if (apiError) {
        return apiError;
      }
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
