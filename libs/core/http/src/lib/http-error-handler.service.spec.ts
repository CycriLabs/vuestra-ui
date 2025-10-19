import { HttpErrorResponse } from '@angular/common/http';
import { HttpErrorHandler } from './http-error-handler.service';

describe('HttpErrorHandler', () => {
  let service: HttpErrorHandler;

  beforeEach(() => {
    service = new HttpErrorHandler();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should parse 400 bad request error', () => {
    const httpErrorResponse = new HttpErrorResponse({
      error: {
        details: [
          {
            detail: 'darf nicht leer sein',
            source: 'create.person.email',
            value: '',
          },
          {
            detail: 'darf nicht leer sein',
            source: 'create.person.firstName',
            value: '',
          },
        ],
        family: 'CLIENT_ERROR',
        message: 'shortened message',
        reasonPhrase: 'Bad Request',
        statusCode: 400,
      },
      status: 400,
      statusText: 'Bad Request',
    });

    const httpError = service.createHttpError(httpErrorResponse, false);

    expect(httpError.message).toBe(
      'An error occurred. Please check the details.'
    );
  });

  it('should parse 500 internal server error', () => {
    const httpErrorResponse = new HttpErrorResponse({
      error: {
        family: 'SERVER_ERROR',
        message: 'No services found.',
        reasonPhrase: 'Internal Server Error',
        statusCode: 500,
      },
      status: 500,
      statusText: 'Internal Server Error',
    });

    const httpError = service.createHttpError(httpErrorResponse, false);

    expect(httpError.message).toBe('No services found.');
  });
});
