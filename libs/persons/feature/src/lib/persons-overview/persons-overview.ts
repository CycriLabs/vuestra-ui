import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { RouterLink } from '@angular/router';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonsOverviewStore } from './persons-overview-store';

@Component({
  selector: 'persons-overview',
  imports: [
    RouterLink,
    MatButton,
    MatDialogModule,
    MatIcon,
    TranslocoDirective,
    MatPaginator,
    HeadingActionsPortalComponent,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons'">
      <eamx-heading-actions-portal id="persons-shell-actions__portal">
        <button mat-flat-button (click)="onCreatePerson($event)">
          <mat-icon>add</mat-icon> {{ t('sec-persons.add-person') }}
        </button>
      </eamx-heading-actions-portal>

      @if (personsQuery.isSuccess()) {
        @for (person of personsQuery.data().data; track person.id) {
          <a class="d-block" [routerLink]="[person.id]">
            {{ person.firstName }} {{ person.lastName }}
          </a>
        }

        <mat-paginator
          [length]="total()"
          [pageIndex]="pageIndex()"
          [pageSize]="pageSize()"
          [pageSizeOptions]="[10, 25, 50]"
          [showFirstLastButtons]="true"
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
