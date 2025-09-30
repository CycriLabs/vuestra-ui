import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFabButton } from '@angular/material/button';
import {
  MatFormField,
  MatLabel,
  MatPrefix,
} from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { PopoverModule, PopoverService } from '@eam-js/components/popover';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { debounceTime } from 'rxjs';
import { TransactionsFilterPanel } from './transactions-filter-panel';
import { TransactionsStore } from './transactions.store';

@Component({
  selector: 'transactions-filter-bar',
  imports: [
    ReactiveFormsModule,
    MatFabButton,
    MatFormField,
    MatInput,
    MatLabel,
    MatPrefix,
    MatIcon,
    TranslocoDirective,
    PopoverModule,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="d-flex gap-2">
        <mat-form-field class="w-100">
          <mat-label>{{ t('sec-transactions.search-placeholder') }}</mat-label>
          <mat-icon matPrefix>search</mat-icon>
          <input matInput type="search" [formControl]="searchControl" />
        </mat-form-field>

        <button #filterButton matFab (click)="toggleFilterDialog()">
          <mat-icon>filter_list</mat-icon>
        </button>
      </div>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransactionsFilterBar {
  private readonly injector = inject(Injector);
  private readonly popover = inject(PopoverService);
  private readonly store = inject(TransactionsStore);

  private readonly filterButton = viewChild.required('filterButton', {
    read: ElementRef,
  });

  protected readonly searchControl = new FormControl<string>(
    this.store.descriptionFilter()
  );

  constructor() {
    this.searchControl.valueChanges.pipe(debounceTime(200)).subscribe(value => {
      this.store.setDescriptionFilter(value || '');
    });
  }

  toggleFilterDialog() {
    this.popover.open(
      TransactionsFilterPanel,
      this.filterButton().nativeElement,
      { injector: this.injector }
    );
  }
}
