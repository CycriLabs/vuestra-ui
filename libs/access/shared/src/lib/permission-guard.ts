import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { RolePermission } from '@vuestra/access/api';
import { PermissionsService } from '@vuestra/access/data-access';

/**
 * Blocks a route without the permission: a navigation within the app stays on
 * the current page, a route opened directly leads to the start page. Use it
 * after the `AuthGuard`, which starts the login.
 */
export function permissionGuard(permission: RolePermission): CanActivateFn {
  return async () => {
    const router = inject(Router);
    const allowed = await inject(PermissionsService).check(permission);
    return allowed || (router.navigated ? false : router.createUrlTree(['/']));
  };
}
