import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ApiError } from '@vuestra/core/http';
import { ErrorService } from './error.service';

@Injectable()
export class CustomErrorHandler implements ErrorHandler {
  private readonly router = inject(Router);
  private readonly errorService = inject(ErrorService);

  handleError(error: Error | HttpErrorResponse | ApiError): void {
    if (!(error instanceof HttpErrorResponse) && !(error instanceof ApiError)) {
      this.errorService.log(error);
      this.router.navigate(['error']);
    }

    // eslint-disable-next-line no-console
    console.error(error);
  }
}
