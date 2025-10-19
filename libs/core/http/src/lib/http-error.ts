import { HttpErrorResponse } from '@angular/common/http';

export interface HttpErrorResponseDetail {
  errorCode: string;
  detail: string;
  source: Record<string, string>;
  value: unknown;
}

export interface HttpErrorResponseDetails {
  statusCode: number;
  reasonPhrase: string;
  family: string;
  errorCode: string;
  message: string;
  details: HttpErrorResponseDetail[];
}

export class HttpError implements Error {
  readonly name = 'HttpError';
  readonly statusCode?: number;
  readonly error: string | object;

  constructor(
    public readonly message: string,
    public readonly original: HttpErrorResponse,
    public readonly errors: HttpErrorResponseDetail[] = []
  ) {
    this.statusCode = original.status;
    this.error = original.error;
  }
}
