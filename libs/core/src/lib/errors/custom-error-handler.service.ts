import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { HttpError } from '@eam-js/core/http';
import { ErrorService } from './error.service';

@Injectable()
export class CustomErrorHandler implements ErrorHandler {
  readonly #router = inject(Router);
  readonly #errorService = inject(ErrorService);

  handleError(error: Error | HttpErrorResponse | HttpError): void {
    if (
      !(error instanceof HttpErrorResponse) &&
      !(error instanceof HttpError)
    ) {
      this.#errorService.log(error);
      this.#router.navigate(['error']);
    }

    // eslint-disable-next-line no-console
    console.error(error);
  }
}
