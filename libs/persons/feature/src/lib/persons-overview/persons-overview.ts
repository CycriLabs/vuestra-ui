import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@vuestra/components/button';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { PageEvent, Paginator } from '@vuestra/components/paginator';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { PersonsOverviewStore } from './persons-overview-store';

@Component({
  selector: 'persons-overview',
  imports: [
    RouterLink,
    TranslocoDirective,
    Button,
    Icon,
    FeatureShellActions,
    Paginator,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons'">
      <ng-container *vxShellActions>
        <button vxButton (click)="onCreatePerson($event)">
          <vx-icon>add</vx-icon> {{ t('sec-persons.add-person') }}
        </button>
      </ng-container>

      @if (personsQuery.isSuccess()) {
        @for (person of personsQuery.data().data; track person.id) {
          <a class="block" [routerLink]="[person.id]">
            {{ person.firstName }} {{ person.lastName }}
            @if (person.email) {
              <span class="text-muted-foreground text-xs">
                {{ person.email }}
              </span>
            }
          </a>
        }

        <vx-paginator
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
