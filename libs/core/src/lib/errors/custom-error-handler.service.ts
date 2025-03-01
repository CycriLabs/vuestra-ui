import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, inject, Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { HttpError } from '@eam-js/core/http';
import { ErrorService } from './error.service';

@Injectable()
export class CustomErrorHandler implements ErrorHandler {
  readonly #router = inject(Router);
  readonly #errorService = inject(ErrorService);
  readonly #zone = inject(NgZone);

  handleError(error: Error | HttpErrorResponse | HttpError): void {
    if (
      !(error instanceof HttpErrorResponse) &&
      !(error instanceof HttpError)
    ) {
      this.#zone.run(() => {
        this.#errorService.log(error);
        this.#router.navigate(['error']);
      });
    }

    console.error(error);
  }
}
