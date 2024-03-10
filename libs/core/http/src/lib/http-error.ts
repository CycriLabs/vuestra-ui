import { HttpErrorResponse } from '@angular/common/http';

export class HttpError implements Error {
  readonly name = 'HttpError';

  constructor(
    public readonly message: string,
    public readonly original: HttpErrorResponse
  ) {}
}
