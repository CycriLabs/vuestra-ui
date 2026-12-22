import {
  HttpContext,
  HttpErrorResponse,
  HttpHandler,
  HttpRequest,
} from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { lastValueFrom, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HttpNotFoundInterceptor,
  REDIRECT_ON_404,
} from './http-not-found.interceptor';

describe('HttpNotFoundInterceptor', () => {
  let interceptor: HttpNotFoundInterceptor;
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };
  let mockHandler: HttpHandler;

  beforeEach(() => {
    mockRouter = {
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        HttpNotFoundInterceptor,
        { provide: Router, useValue: mockRouter },
      ],
    });

    interceptor = TestBed.inject(HttpNotFoundInterceptor);
    mockHandler = {
      handle: vi.fn(),
    } as unknown as HttpHandler;
  });

  it('should pass through successful requests without modification', async () => {
    const request = new HttpRequest('GET', '/api/test');
    const mockResponse = { status: 200 };

    vi.mocked(mockHandler.handle).mockReturnValue(of(mockResponse as any));

    const response = await lastValueFrom(
      interceptor.intercept(request, mockHandler)
    );

    expect(response).toBe(mockResponse);
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('should not redirect when error status is not 404', async () => {
    const request = new HttpRequest('GET', '/api/test', {
      context: new HttpContext().set(REDIRECT_ON_404, true),
    });
    const error = new HttpErrorResponse({
      status: 500,
      statusText: 'Internal Server Error',
    });

    vi.mocked(mockHandler.handle).mockReturnValue(throwError(() => error));

    await expect(
      lastValueFrom(interceptor.intercept(request, mockHandler))
    ).rejects.toBe(error);
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('should not redirect when status is 404 but REDIRECT_ON_404 is false', async () => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
    });

    vi.mocked(mockHandler.handle).mockReturnValue(throwError(() => error));

    await expect(
      lastValueFrom(interceptor.intercept(request, mockHandler))
    ).rejects.toBe(error);
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('should not redirect when status is 404 but REDIRECT_ON_404 is explicitly false', async () => {
    const request = new HttpRequest('GET', '/api/test', {
      context: new HttpContext().set(REDIRECT_ON_404, false),
    });
    const error = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
    });

    vi.mocked(mockHandler.handle).mockReturnValue(throwError(() => error));

    await expect(
      lastValueFrom(interceptor.intercept(request, mockHandler))
    ).rejects.toBe(error);
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });

  it('should redirect to /not-found when status is 404 and REDIRECT_ON_404 is true', async () => {
    const request = new HttpRequest('GET', '/api/test', {
      context: new HttpContext().set(REDIRECT_ON_404, true),
    });
    const error = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
    });

    vi.mocked(mockHandler.handle).mockReturnValue(throwError(() => error));

    await expect(
      lastValueFrom(interceptor.intercept(request, mockHandler))
    ).rejects.toBe(error);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/not-found'], {
      replaceUrl: true,
    });
    expect(mockRouter.navigate).toHaveBeenCalledTimes(1);
  });

  it('should re-throw error after redirecting', async () => {
    const request = new HttpRequest('GET', '/api/test', {
      context: new HttpContext().set(REDIRECT_ON_404, true),
    });
    const error = new HttpErrorResponse({
      status: 404,
      statusText: 'Not Found',
      url: '/api/test',
    });

    vi.mocked(mockHandler.handle).mockReturnValue(throwError(() => error));

    try {
      await lastValueFrom(interceptor.intercept(request, mockHandler));
      expect.fail('Should have thrown an error');
    } catch (err: any) {
      expect(err).toBeInstanceOf(HttpErrorResponse);
      expect(err.status).toBe(404);
      expect(err.url).toBe('/api/test');
    }
  });

  it('should handle non-HttpErrorResponse errors without redirecting', async () => {
    const request = new HttpRequest('GET', '/api/test', {
      context: new HttpContext().set(REDIRECT_ON_404, true),
    });
    const error = new Error('Network error');

    vi.mocked(mockHandler.handle).mockReturnValue(throwError(() => error));

    await expect(
      lastValueFrom(interceptor.intercept(request, mockHandler))
    ).rejects.toBe(error);
    expect(mockRouter.navigate).not.toHaveBeenCalled();
  });
});
