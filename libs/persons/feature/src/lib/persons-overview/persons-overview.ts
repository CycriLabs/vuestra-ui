import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { Paginator } from '@eam-js/components/paginator';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonsOverviewStore } from './persons-overview-store';

@Component({
  selector: 'persons-overview',
  imports: [
    RouterLink,
    MatDialogModule,
    TranslocoDirective,
    Button,
    Icon,
    HeadingActionsPortalComponent,
    Paginator,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons'">
      <eamx-heading-actions-portal id="persons-shell-actions__portal">
        <button eamxButton (click)="onCreatePerson($event)">
          <eamx-icon>add</eamx-icon> {{ t('sec-persons.add-person') }}
        </button>
      </eamx-heading-actions-portal>

      @if (personsQuery.isSuccess()) {
        @for (person of personsQuery.data().data; track person.id) {
          <a class="block" [routerLink]="[person.id]">
            {{ person.firstName }} {{ person.lastName }}
          </a>
        }

        <eamx-paginator
          align="end"
          [currentPage]="pageIndex()"
          [pageSize]="pageSize()"
          [showFirstLastButtons]="true"
          [showPageInfo]="true"
          [showPageNumbers]="true"
          [showPageSizeSelector]="true"
          [totalItems]="total()"
          (page)="onPageChange($event)"
        />
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [PersonsOverviewStore],
  host: {
    '(document:keydown.c)': 'onCreatePerson($event)',
  },
})
export class PersonsOverview {
  private readonly store = inject(PersonsOverviewStore);

  protected readonly personsQuery = this.store.personsQuery;
  readonly total = computed(
    () => this.personsQuery.data()?.meta.totalCount || 0
  );
  protected readonly pageIndex = this.store.pageIndex;
  protected readonly pageSize = this.store.pageSize;

  protected onPageChange($event: PageEvent) {
    this.store.setPage($event);
  }

  onCreatePerson($event: Event | KeyboardEvent | MouseEvent) {
    if ($event.target instanceof HTMLInputElement) {
      return true;
    }

    this.store.openCreatePersonDialog();
    return false;
  }
}
