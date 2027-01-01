import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthGuard } from './auth-guard.service';
import { AuthService } from './auth.service';

@Component({ template: '' })
class Page {}

describe('AuthGuard', () => {
  function setup(
    isAuthenticated: boolean,
    login: () => Promise<boolean>,
    sessionEnded = false
  ) {
    const auth = {
      sessionEnded: () => sessionEnded,
      canActivateProtectedRoutes: () => isAuthenticated,
      runInitialLoginSequence: vi.fn(login),
    };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', component: Page },
          { path: 'issues', component: Page, canActivate: [AuthGuard] },
        ]),
        { provide: AuthService, useValue: auth },
      ],
    });
    return { auth, router: TestBed.inject(Router) };
  }

  it('opens the page for signed-in users without a login', async () => {
    const { auth, router } = setup(true, () => Promise.resolve(true));

    await router.navigateByUrl('/issues?page=2');

    expect(router.url).toBe('/issues?page=2');
    expect(auth.runInitialLoginSequence).not.toHaveBeenCalled();
  });

  it('keeps the navigation pending while the login redirects', async () => {
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    const { auth, router } = setup(false, () => new Promise(() => {}));
    const settled = vi.fn();

    router.navigateByUrl('/issues').then(settled, settled);
    await new Promise(resolve => setTimeout(resolve, 20));

    expect(auth.runInitialLoginSequence).toHaveBeenCalledWith(true, undefined);
    expect(settled).not.toHaveBeenCalled();
    expect(router.getCurrentNavigation()?.initialUrl.toString()).toBe(
      '/issues'
    );
  });

  it('opens the page if the login succeeds without a redirect', async () => {
    const { router } = setup(false, () => Promise.resolve(true));

    await router.navigateByUrl('/issues');

    expect(router.url).toBe('/issues');
  });

  it('opens the start page if the login cannot be started', async () => {
    const { router } = setup(false, () => Promise.resolve(false));

    await router.navigateByUrl('/issues');

    expect(router.url).toBe('/');
  });

  it('returns to the clicked page, not to the current one', async () => {
    const { auth, router } = setup(false, () => Promise.resolve(true));
    await router.navigateByUrl('/');

    await router.navigateByUrl('/issues?state=s1');

    expect(auth.runInitialLoginSequence).toHaveBeenCalledWith(
      true,
      '/issues?state=s1'
    );
  });

  it('keeps the page of an ended session if the login cannot be started', async () => {
    const { router } = setup(false, () => Promise.resolve(false), true);
    await router.navigateByUrl('/?page=2');

    expect(await router.navigateByUrl('/issues')).toBe(false);

    expect(router.url).toBe('/?page=2');
  });
});
