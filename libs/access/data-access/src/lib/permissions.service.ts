import { computed, inject, Service } from '@angular/core';
import { RolePermission } from '@vuestra/access/api';
import { AuthService } from '@vuestra/core/auth';
import { injectQuery, QueryClient, queryOptions } from '@vuestra/core/http';
import { milliseconds } from '@vuestra/core/time';
import { lastValueFrom } from 'rxjs';
import { ACCESS_KEYS, AccessApiService } from './access-api.service';

const STALE_TIME_MS = milliseconds({ minutes: 5 });

/**
 * The permissions the current user holds through their roles, loaded once the
 * user is logged in. They only decide what the UI offers; the backend checks
 * every request itself.
 */
@Service()
export class PermissionsService {
  private readonly authService = inject(AuthService);
  private readonly client = inject(AccessApiService);
  private readonly queryClient = inject(QueryClient);

  private readonly query = injectQuery(() => ({
    ...this.options(),
    enabled: this.authService.isAuthenticated(),
  }));
  private readonly permissions = computed<ReadonlySet<string>>(
    () =>
      new Set(
        this.authService.isAuthenticated()
          ? this.query.data()?.permissions
          : undefined
      )
  );

  /**
   * Whether the user holds the permission; `false` until the permissions are
   * loaded. Reads a signal, so templates and computed signals update.
   */
  has(permission: RolePermission): boolean {
    return this.permissions().has(permission);
  }

  /** Like `has`, but waits for the permissions, e.g. in route guards. */
  async check(permission: RolePermission): Promise<boolean> {
    if (!this.authService.isAuthenticated()) {
      return false;
    }
    try {
      const { permissions } = await this.queryClient.ensureQueryData(
        this.options()
      );
      return permissions.includes(permission);
    } catch {
      return false;
    }
  }

  private options() {
    return queryOptions({
      queryKey: ACCESS_KEYS.myPermissions(this.authService.user()?.id),
      queryFn: () => lastValueFrom(this.client.myPermissions()),
      staleTime: STALE_TIME_MS,
      // guards wait for the result, so give up at some point
      retry: 2,
    });
  }
}
