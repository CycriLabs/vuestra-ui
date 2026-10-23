import { inject, Injectable, Injector, signal } from '@angular/core';
import { Dialog } from '@eam-js/components/dialog';
import { injectQuery, keepPreviousData } from '@eam-js/core/http';
import {
  CreateOrganizationDto,
  OrganizationDto,
  PersonStatus,
} from '@eam-js/persons/api';
import { ORGANIZATIONS_KEYS } from '@eam-js/persons/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { Observable } from 'rxjs';
import { OrganizationDialog } from '../dialogs/organization-dialog';
import { MOCK_ORGANIZATIONS } from './mock-organizations';

@Injectable()
export class OrganizationsOverviewStore {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);

  /** Whether archived organizations are shown as well. */
  readonly showArchived = signal(false);

  private readonly status = (): PersonStatus | undefined =>
    this.showArchived() ? undefined : 'ACTIVE';

  readonly organizationsQuery = injectQuery(() => {
    const status = this.status();
    return {
      queryKey: ORGANIZATIONS_KEYS.list(status),
      queryFn: async (): Promise<OrganizationDto[]> =>
        MOCK_ORGANIZATIONS.filter(
          organization => !status || organization.status === status
        ),
      placeholderData: keepPreviousData,
    };
  });

  /**
   * Opens the dialog to create an organization; emits the organization to
   * create once confirmed.
   */
  openCreateDialog(): Observable<CreateOrganizationDto> {
    return this.dialogService
      .open<CreateOrganizationDto | null>(OrganizationDialog, {
        injector: this.injector,
      })
      .closed.pipe(truthy());
  }
}
