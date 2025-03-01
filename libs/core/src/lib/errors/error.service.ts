import { inject, Injectable, signal } from '@angular/core';
import { Logger } from '@eam-js/core/logging';
import { ApplicationError } from './application-error';

const ERROR_CACHE_SIZE = 10;

@Injectable({ providedIn: 'root' })
export class ErrorService {
  readonly #logger = inject(Logger);
  readonly #errors = signal<ApplicationError[]>([]);

  log(error: Error) {
    const applicationError: ApplicationError = {
      timestamp: Date.now(),
      message: error.message || 'Caught an error with no message.',
      error,
    };

    this.#logger.error(applicationError);

    this.#errors.set([
      applicationError,
      ...this.#errors().slice(0, ERROR_CACHE_SIZE - 1),
    ]);
  }

  clearAll() {
    this.#errors.set([]);
  }

  get errors() {
    return this.#errors.asReadonly();
  }
}
