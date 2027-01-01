import { computed, inject, Injector } from '@angular/core';
import { Dialog } from '@vuestra/components/dialog';
import { composeMixins, Pagination } from '@vuestra/core/data-access';
import {
  injectMutation,
  injectQuery,
  keepPreviousData,
} from '@vuestra/core/http';
import { PersonsRepository } from '@vuestra/persons/data-access';
import { CreatePersonDialog } from '../dialogs/create-person-dialog';

export class PersonsOverviewStore extends composeMixins(Pagination) {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly repository = inject(PersonsRepository);

  private readonly criteria = computed(() => ({
    $top: this.pageSize(),
    $skip: this.offset(),
  }));

  readonly personsQuery = injectQuery(() => ({
    ...this.repository.persons(this.criteria()),
    placeholderData: keepPreviousData,
  }));

  readonly createPersonMutation = injectMutation(() =>
    this.repository.createPerson()
  );

  openCreatePersonDialog() {
    if (this.dialogService.openDialogs.length > 0) {
      return;
    }

    // the dialog starts without the error of an earlier attempt
    this.createPersonMutation.reset();
    this.dialogService.open(CreatePersonDialog, {
      injector: this.injector,
    });
  }
}
