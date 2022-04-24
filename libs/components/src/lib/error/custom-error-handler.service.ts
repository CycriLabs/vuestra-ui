import { HttpErrorResponse } from '@angular/common/http';
import { ErrorHandler, Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { HttpError } from '@eam-js/common/http';
import { ErrorService } from './error.service';

@Injectable()
export class CustomErrorHandler implements ErrorHandler {
  constructor(
    private readonly router: Router,
    private readonly errorService: ErrorService,
    private readonly zone: NgZone
  ) {}

  handleError(error: any) {
    if (
      !(error instanceof HttpErrorResponse) &&
      !(error instanceof HttpError)
    ) {
      this.zone.run(() => {
        this.errorService.log(error);
        this.router.navigate(['error']);
      });
    }

    console.error(error);
  }
}
