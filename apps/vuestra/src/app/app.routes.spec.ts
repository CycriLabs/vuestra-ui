import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@vuestra/core/auth';
import { appRoutes } from './app.routes';

describe('appRoutes', () => {
  async function navigateToRoot(isAuthenticated: boolean) {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(appRoutes),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: signal(isAuthenticated),
            canActivateProtectedRoutes: signal(isAuthenticated),
            runInitialLoginSequence: vi.fn(),
          },
        },
      ],
    });

    // Without a router outlet, only the URL is resolved and no view rendered
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/');
    return router.url;
  }

  it('should start with the landing page for anonymous users', async () => {
    expect(await navigateToRoot(false)).toBe('/home');
  });

  it('should start with the dashboard for authenticated users', async () => {
    expect(await navigateToRoot(true)).toBe('/dashboard');
  });
});
