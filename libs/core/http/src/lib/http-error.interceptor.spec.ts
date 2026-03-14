import {
  HTTP_INTERCEPTORS,
  HttpClient,
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { HttpError } from './http-error';
import { HttpErrorHandler } from './http-error-handler.service';
import { HttpErrorInterceptor } from './http-error.interceptor';

describe('HttpErrorInterceptor', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi()),
        provideHttpClientTesting(),
        HttpErrorHandler,
        {
          provide: HTTP_INTERCEPTORS,
          useClass: HttpErrorInterceptor,
          multi: true,
        },
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  it('should forward successful responses without modification', async () => {
    const mockData = { data: 'success' };

    const request$ = httpClient.get('/test');
    const responsePromise = firstValueFrom(request$);

    const req = httpTestingController.expectOne('/test');
    req.flush(mockData);

    const response = await responsePromise;

    expect(response).toEqual(mockData);
  });

  it('should transform HttpErrorResponse into HttpError', async () => {
    const request$ = httpClient.get('/test');
    const responsePromise = firstValueFrom(request$);

    const req = httpTestingController.expectOne('/test');
    req.flush('Server error', {
      status: 500,
      statusText: 'Internal Server Error',
    });

    await expect(responsePromise).rejects.toBeInstanceOf(HttpError);
  });

  it('should include error message in HttpError', async () => {
    const errorBody = [{ details: 'Validation failed' }];

    const request$ = httpClient.get('/test');
    const responsePromise = firstValueFrom(request$);

    const req = httpTestingController.expectOne('/test');
    req.flush(errorBody, { status: 400, statusText: 'Bad Request' });

    try {
      await responsePromise;
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError);
      expect((error as HttpError).message).toBe(
        'The server returned code undefined with message "Bad Request".'
      );
    }
  });

  it('should handle 401 errors with authentication message', async () => {
    const request$ = httpClient.get('/test');
    const responsePromise = firstValueFrom(request$);

    const req = httpTestingController.expectOne('/test');
    req.flush(null, { status: 401, statusText: 'Unauthorized' });

    try {
      await responsePromise;
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError);
      expect((error as HttpError).message).toBe('Authentication failed.');
    }
  });

  it('should handle network errors with server unavailable message', async () => {
    const request$ = httpClient.get('/test');
    const responsePromise = firstValueFrom(request$);

    const req = httpTestingController.expectOne('/test');
    req.error(new ProgressEvent('error'), { status: 0 });

    try {
      await responsePromise;
    } catch (error) {
      expect(error).toBeInstanceOf(HttpError);
      expect((error as HttpError).message).toBe(
        'The server is currently not available.'
      );
    }
  });
});
