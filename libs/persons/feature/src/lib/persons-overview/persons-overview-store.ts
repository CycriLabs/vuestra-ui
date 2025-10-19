import { inject, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ToastService } from '@eam-js/components/toast';
import { composeMixins, Pagination } from '@eam-js/core/data-access';
import { injectMutation, injectQuery } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import { CreatePersonDto } from '@eam-js/persons/api';
import { PERSONS_KEYS, PersonsApiService } from '@eam-js/persons/data-access';
import { lastValueFrom } from 'rxjs';
import { CreatePersonDialog } from '../dialogs/create-person-dialog';

export class PersonsOverviewStore extends composeMixins(Pagination) {
  private readonly toast = inject(ToastService);
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(MatDialog);
  private readonly api = inject(PersonsApiService);

  readonly personsQuery = injectQuery(() => ({
    queryKey: PERSONS_KEYS.criteria({
      $top: this.pageSize(),
      $skip: this.offset(),
    }),
    queryFn: () =>
      lastValueFrom(
        this.api.read({
          $top: this.pageSize(),
          $skip: this.offset(),
        })
      ),
  }));

  readonly createPersonMutation = injectMutation(() => ({
    mutationFn: ({ payload }: { payload: CreatePersonDto }) =>
      lastValueFrom(this.api.create(createPayload(payload))),
    onSuccess: result => {
      this.toast.success({
        title: 'persons.notifications.personCreated.title',
        message: 'persons.notifications.personCreated.message',
        params: {
          person: result.data,
        },
      });
      this.personsQuery.refetch();
    },
  }));

  openCreatePersonDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    this.dialogService.open<CreatePersonDialog>(CreatePersonDialog, {
      injector: this.injector,
    });
  }
}
