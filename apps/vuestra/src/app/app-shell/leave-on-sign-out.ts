import { inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Dialog } from '@vuestra/components/dialog';
import { AuthService } from '@vuestra/core/auth';
import { QueryClient } from '@vuestra/core/http';

/**
 * Opens the start page without any data of the user after a sign-out that did
 * not leave the page, e.g. one in another tab. Must be called in an injection
 * context.
 */
export function leaveOnSignOut(): void {
  const dialog = inject(Dialog);
  const queryClient = inject(QueryClient);
  const router = inject(Router);

  inject(AuthService)
    .signedOut.pipe(takeUntilDestroyed())
    .subscribe(async () => {
      dialog.closeAll();
      const opened = await router.navigateByUrl('/home').catch(() => false);
      // the page has to be gone first, it would load its data again
      queryClient.clear();
      if (opened === false) {
        window.location.replace('/home');
      }
    });
}
