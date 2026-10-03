import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ApiError } from './http-error';
import { HttpErrorHandler } from './http-error-handler.service';
import { HTTP_ERROR_MAPPERS, HttpErrorMapper } from './http-error-mapper';

describe('HttpErrorHandler', () => {
  const request = new HttpRequest('GET', '/test');

  function createService(mappers: HttpErrorMapper[] = []): HttpErrorHandler {
    TestBed.configureTestingModule({
      providers: [
        HttpErrorHandler,
        ...mappers.map(mapper => ({
          provide: HTTP_ERROR_MAPPERS,
          useValue: mapper,
          multi: true,
        })),
      ],
    });
    return TestBed.inject(HttpErrorHandler);
  }

  it('should use the first mapper returning an error', () => {
    const skipped: HttpErrorMapper = () => undefined;
    const mapped: HttpErrorMapper = res =>
      new ApiError('mapped', res.status, [], 'CODE');
    const service = createService([skipped, mapped]);

    const error = service.createApiError(
      new HttpErrorResponse({ status: 400, error: {} }),
      request
    );

    expect(error.message).toBe('mapped');
    expect(error.code).toBe('CODE');
  });

  it('should fall back to a generic message for unmapped bodies', () => {
    const service = createService([() => undefined]);
    const response = new HttpErrorResponse({
      status: 500,
      statusText: 'Internal Server Error',
      error: '<html></html>',
    });

    const error = service.createApiError(response, request);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toBeInstanceOf(Error);
    expect(error.status).toBe(500);
    expect(error.cause).toBe(response);
    expect(error.message).toBe(
      'The server returned code 500 with message "Internal Server Error".'
    );
  });

  it('should fall back to a generic message without body', () => {
    const service = createService();

    const error = service.createApiError(
      new HttpErrorResponse({ status: 503 }),
      request
    );

    expect(error.message).toBe('The server returned code 503 with no body.');
  });

  it('should report 404 with the requested url', () => {
    const service = createService();

    const error = service.createApiError(
      new HttpErrorResponse({ status: 404, url: '/missing' }),
      request
    );

    expect(error.message).toBe(
      "The requested endpoint '/missing' is not existing."
    );
  });
});
