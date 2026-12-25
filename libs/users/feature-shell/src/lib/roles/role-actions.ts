import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { RoleDto, SaveRoleDto } from '@vuestra/access/api';
import {
  ACCESS_KEYS,
  AccessApiService,
  PermissionsService,
} from '@vuestra/access/data-access';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, injectMutation, QueryClient } from '@vuestra/core/http';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom } from 'rxjs';

/**
 * Changes roles and their assignments and refreshes what depends on them,
 * also the permissions of the current user. Leaves the role administration if
 * the user may not manage roles any more. Provide it in the component that
 * offers the actions.
 */
@Injectable()
export class RoleActions {
  private readonly router = inject(Router);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly permissions = inject(PermissionsService);
  private readonly client = inject(AccessApiService);

  readonly createMutation = injectMutation(() => ({
    mutationFn: (role: SaveRoleDto) =>
      lastValueFrom(this.client.createRole(role)),
    onSuccess: () => this.changed(),
  }));

  readonly updateMutation = injectMutation(() => ({
    mutationFn: ({ id, role }: { id: string; role: SaveRoleDto }) =>
      lastValueFrom(this.client.updateRole(id, role)),
    onSuccess: async (role: RoleDto) => {
      this.toastService.success({
        message: 'roles.saved',
        params: { role: role.name },
      });
      await this.changed();
    },
  }));

  private readonly deleteMutation = injectMutation(() => ({
    mutationFn: (role: RoleDto) =>
      lastValueFrom(this.client.deleteRole(role.id)),
    onSuccess: async (_: void, role: RoleDto) => {
      this.toastService.success({
        message: 'roles.deleted',
        params: { role: role.name },
      });
      // leave the page first, else it would load the deleted role again
      await this.router.navigate(['/users', 'roles']);
      await this.changed();
    },
    onError: (error: ApiError) => this.failed('delete', error),
  }));

  readonly assignMutation = injectMutation(() => ({
    mutationFn: ({ role, personId }: { role: RoleDto; personId: string }) =>
      lastValueFrom(this.client.assignRole(role.id, personId)),
    onSuccess: () => this.changed(),
    onError: (error: ApiError) => this.failed('assign', error),
  }));

  readonly unassignMutation = injectMutation(() => ({
    mutationFn: ({ role, personId }: { role: RoleDto; personId: string }) =>
      lastValueFrom(this.client.unassignRole(role.id, personId)),
    onSuccess: () => this.changed(),
    onError: (error: ApiError) => this.failed('unassign', error),
  }));

  /** Deletes a role after asking. */
  delete(role: RoleDto) {
    this.confirmationService
      .open({
        title: 'roles.deleteTitle',
        message: 'roles.deleteMessage',
        params: { role: role.name, count: role.assignmentCount },
      })
      .pipe(truthy())
      .subscribe(() => this.deleteMutation.mutate(role));
  }

  /** Removes a role from a person after asking. */
  unassign(role: RoleDto, person: { id: string; name: string; me: boolean }) {
    this.confirmationService
      .open({
        title: 'roles.unassignTitle',
        message: person.me
          ? 'roles.unassignMeMessage'
          : 'roles.unassignMessage',
        params: { role: role.name, name: person.name },
      })
      .pipe(truthy())
      .subscribe(() =>
        this.unassignMutation.mutate({ role, personId: person.id })
      );
  }

  private async changed() {
    // the change may affect the current user as well
    await this.queryClient.invalidateQueries({
      queryKey: ACCESS_KEYS.allMyPermissions(),
    });
    if (!(await this.permissions.check('access.roles.manage'))) {
      await this.router.navigateByUrl('/');
      return;
    }
    await this.queryClient.invalidateQueries({ queryKey: ACCESS_KEYS.roles() });
  }

  private failed(action: 'delete' | 'assign' | 'unassign', error: ApiError) {
    this.toastService.error({
      title: `roles.errors.${action}`,
      message: error.message,
    });
  }
}
