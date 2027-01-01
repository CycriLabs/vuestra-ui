import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { checkSession } from './check-session.guard';

@Component({ template: '' })
class Page {}

describe('checkSession', () => {
  it('asks only on the first page of a tab', async () => {
    const auth = { checkSession: vi.fn(() => Promise.resolve()) };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'home', component: Page, canActivate: [checkSession] },
          { path: 'blog', component: Page, canActivate: [checkSession] },
        ]),
        { provide: AuthService, useValue: auth },
      ],
    });
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/blog?tag=t1');
    expect(router.url).toBe('/blog?tag=t1');
    await router.navigateByUrl('/home');

    expect(router.url).toBe('/home');
    expect(auth.checkSession).toHaveBeenCalledOnce();
  });
});
