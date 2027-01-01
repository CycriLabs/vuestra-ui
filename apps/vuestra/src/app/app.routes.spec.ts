import {
  createEnvironmentInjector,
  EnvironmentInjector,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthGuard, AuthService, checkSession } from '@vuestra/core/auth';
import {
  DEFAULT_WIDGETS,
  WIDGET_DEFINITIONS,
} from '@vuestra/dashboard/widgets';
import { appRoutes } from './app.routes';
import dashboardRoutes from './dashboard.routes';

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
            checkSession: () => Promise.resolve(),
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

  it('should ask for the login or check for a session on every page', () => {
    const unguarded = appRoutes
      .filter(({ redirectTo }) => redirectTo === undefined)
      .filter(
        ({ canActivate }) =>
          !canActivate?.includes(AuthGuard) &&
          !canActivate?.includes(checkSession)
      );

    expect(unguarded).toEqual([]);
  });

  it('should register the widgets with the routes of the dashboard', () => {
    const [route] = dashboardRoutes;
    const injector = createEnvironmentInjector(
      route.providers ?? [],
      TestBed.inject(EnvironmentInjector)
    );

    expect(injector.get(WIDGET_DEFINITIONS).length).toBeGreaterThan(0);
    expect(injector.get(WIDGET_DEFINITIONS)).toEqual(
      expect.arrayContaining([...injector.get(DEFAULT_WIDGETS)])
    );
  });
});
