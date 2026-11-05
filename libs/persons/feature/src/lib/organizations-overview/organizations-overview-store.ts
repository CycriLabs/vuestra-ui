import { inject, Injectable, Injector, signal } from '@angular/core';
import { Router } from '@angular/router';
import { createPayload } from '@vuestra/backend/api';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@vuestra/core/http';
import {
  CreateOrganizationDto,
  OrganizationDto,
  PersonStatus,
} from '@vuestra/persons/api';
import {
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
  OrganizationsRepository,
} from '@vuestra/persons/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { lastValueFrom, Observable } from 'rxjs';
import { OrganizationDialog } from '../dialogs/organization-dialog';

const I18N = 'persons.organizationsOverview';

@Injectable()
export class OrganizationsOverviewStore {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly dialogService = inject(Dialog);
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(OrganizationsApiService);
  private readonly repository = inject(OrganizationsRepository);

  /** Whether archived organizations are shown as well. */
  readonly showArchived = signal(false);

  private readonly status = (): PersonStatus | undefined =>
    this.showArchived() ? undefined : 'ACTIVE';

  readonly organizationsQuery = injectQuery(() => ({
    ...this.repository.organizations(this.status()),
    placeholderData: keepPreviousData,
  }));

  /** Creates an organization and opens it. */
  readonly createMutation = injectMutation(() => ({
    mutationFn: (organization: CreateOrganizationDto) =>
      lastValueFrom(this.service.create(createPayload(organization))),
    onSuccess: (organization: OrganizationDto) => {
      this.toastService.success({
        message: `${I18N}.created`,
        params: { name: organization.name },
      });
      this.queryClient.invalidateQueries({
        queryKey: ORGANIZATIONS_KEYS.all(),
      });
      this.router.navigate(['/organizations', organization.id]);
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.create`,
        message: error.message,
      }),
  }));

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

  /** Reads the organizations again, keeping the shown ones meanwhile. */
  reload() {
    this.queryClient.invalidateQueries({ queryKey: ORGANIZATIONS_KEYS.all() });
  }
}
