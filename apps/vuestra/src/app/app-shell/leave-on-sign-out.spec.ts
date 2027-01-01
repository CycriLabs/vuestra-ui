import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Dialog } from '@vuestra/components/dialog';
import { AuthService } from '@vuestra/core/auth';
import { QueryClient } from '@vuestra/core/http';
import { Subject } from 'rxjs';
import { leaveOnSignOut } from './leave-on-sign-out';

@Component({ template: '' })
class Page {}

describe('leaveOnSignOut', () => {
  it('opens the start page without dialogs and loaded data', async () => {
    const signedOut = new Subject<void>();
    const queryClient = new QueryClient();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'home', component: Page },
          { path: 'issues', component: Page },
        ]),
        { provide: AuthService, useValue: { signedOut } },
        { provide: QueryClient, useValue: queryClient },
      ],
    });
    const router = TestBed.inject(Router);
    const dialog = TestBed.inject(Dialog);
    await router.navigateByUrl('/issues?state=s1');
    queryClient.setQueryData(['issues'], ['i1']);
    dialog.open(Page);
    TestBed.runInInjectionContext(() => leaveOnSignOut());

    signedOut.next();

    await vi.waitFor(() => expect(router.url).toBe('/home'));
    expect(dialog.openDialogs).toEqual([]);
    expect(queryClient.getQueryCache().getAll()).toEqual([]);
  });
});
