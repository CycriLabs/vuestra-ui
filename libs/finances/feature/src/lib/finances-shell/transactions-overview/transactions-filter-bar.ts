import {
  Component,
  inject,
  Injector,
  input,
  model,
  output,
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
          [attr.aria-activedescendant]="activeDescendant()"
          [attr.aria-controls]="controls()"
          [attr.aria-label]="t('sec-transactions.search-placeholder')"
          [placeholder]="t('sec-transactions.search-placeholder')"
          [(ngModel)]="searchValue"
          (keydown)="onKeydown($event)"
        />

        <button
          eamxButton
          [attr.aria-label]="t('sec-transactions.filter')"
          (click)="toggleFilterDialog($event)"
        >
          <eamx-icon>filter_list</eamx-icon>
        </button>
      </div>
    </ng-container>
  `,
})
export class TransactionsFilterBar {
  private readonly injector = inject(Injector);
  private readonly popover = inject(PopoverService);
  private readonly store = inject(TransactionsStore);

  protected readonly searchValue = model<string>('');

  /** Id of the results list the search field drives. */
  readonly controls = input<string>();
  /** Id of the highlighted result. */
  readonly activeDescendant = input<string | null>();

  /** Arrow keys and Enter, forwarded to the results; focus stays here. */
  readonly navigate = output<KeyboardEvent>();

  constructor() {
    toObservable(this.searchValue)
      .pipe(debounceTime(200))
      .subscribe(value => {
        this.store.setDescriptionFilter(value || '');
      });
  }

  protected onKeydown(event: KeyboardEvent) {
    if (['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
      this.navigate.emit(event);
    }
  }

  toggleFilterDialog($event: PointerEvent) {
    this.popover.open(TransactionsFilterPanel, $event.target as HTMLElement, {
      injector: this.injector,
    });
  }
}
