import { inject, Injectable, signal } from '@angular/core';
import { Logger } from '@eam-js/core/logging';
import { CURRENT_DATE_FACTORY } from '@eam-js/core/time';
import { ApplicationError } from './application-error';

const ERROR_CACHE_SIZE = 10;

@Injectable({ providedIn: 'root' })
export class ErrorService {
  private readonly logger = inject(Logger);
  private readonly currentDate = inject(CURRENT_DATE_FACTORY);

  private readonly _errors = signal<ApplicationError[]>([]);
  readonly errors = this._errors.asReadonly();

  log(error: Error) {
    const applicationError: ApplicationError = {
      timestamp: this.currentDate().getTime(),
      message: error.message || 'Caught an error with no message.',
      error,
    };

    this.logger.error(applicationError);

    this._errors.set([
      applicationError,
      ...this.errors().slice(0, ERROR_CACHE_SIZE - 1),
    ]);
  }

  clearAll() {
    this._errors.set([]);
  }
}
