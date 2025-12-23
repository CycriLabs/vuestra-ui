import {
  ChangeDetectionStrategy,
  Component,
  inject,
  Injector,
  model,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { PopoverModule, PopoverService } from '@eam-js/components/popover';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { debounceTime } from 'rxjs';
import { TransactionsFilterPanel } from './transactions-filter-panel';
import { TransactionsStore } from './transactions.store';

@Component({
  selector: 'transactions-filter-bar',
  imports: [
    FormsModule,
    TranslocoDirective,
    Button,
    Icon,
    Input,
    PopoverModule,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <div class="flex gap-2">
        <input
          eamxInput
          type="search"
          [placeholder]="t('sec-transactions.search-placeholder')"
          [(ngModel)]="searchValue"
        />

        <button eamxButton (click)="toggleFilterDialog($event)">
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

  protected readonly searchValue = model<string>('');

  constructor() {
    toObservable(this.searchValue)
      .pipe(debounceTime(200))
      .subscribe(value => {
        this.store.setDescriptionFilter(value || '');
      });
  }

  toggleFilterDialog($event: PointerEvent) {
    this.popover.open(TransactionsFilterPanel, $event.target as HTMLElement, {
      injector: this.injector,
    });
  }
}
