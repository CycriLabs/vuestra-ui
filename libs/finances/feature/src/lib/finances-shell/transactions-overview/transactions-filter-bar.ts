import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  Injector,
  viewChild,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  MatFormField,
  MatLabel,
  MatPrefix,
} from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { PopoverModule, PopoverService } from '@eam-js/components/popover';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { debounceTime } from 'rxjs';
import { TransactionsFilterPanel } from './transactions-filter-panel';
import { TransactionsStore } from './transactions.store';

@Component({
  selector: 'transactions-filter-bar',
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatInput,
    MatLabel,
    MatPrefix,
    TranslocoDirective,
    Button,
    Icon,
    PopoverModule,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="flex gap-2">
        <mat-form-field class="w-full">
          <mat-label>{{ t('sec-transactions.search-placeholder') }}</mat-label>
          <eamx-icon matPrefix>search</eamx-icon>
          <input matInput type="search" [formControl]="searchControl" />
        </mat-form-field>

        <button #filterButton eamxButton (click)="toggleFilterDialog()">
          <eamx-icon>filter_list</eamx-icon>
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
