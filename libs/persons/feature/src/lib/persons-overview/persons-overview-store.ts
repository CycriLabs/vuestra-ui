import { computed, inject, Injector } from '@angular/core';
import { MatDialog } from '@eam-js/components/dialog';
import { composeMixins, Pagination } from '@eam-js/core/data-access';
import {
  injectMutation,
  injectQuery,
  keepPreviousData,
} from '@eam-js/core/http';
import { PersonsRepository } from '@eam-js/persons/data-access';
import { CreatePersonDialog } from '../dialogs/create-person-dialog';

export class PersonsOverviewStore extends composeMixins(Pagination) {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(MatDialog);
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

    this.dialogService.open<CreatePersonDialog>(CreatePersonDialog, {
      injector: this.injector,
    });
  }
}
