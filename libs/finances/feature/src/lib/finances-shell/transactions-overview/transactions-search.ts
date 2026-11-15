import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { SEARCH_DEBOUNCE } from '@vuestra/components/filter-bar';
import { Input } from '@vuestra/components/input';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TransactionsStore } from './transactions.store';

/**
 * Searches the transactions by description and moves through the results
 * with the arrow keys while the focus stays in the field. Applies the typed
 * text after a pause, trimmed, to the description filter, and shows the
 * filter again when it changes otherwise, e.g. when the filters are cleared.
 */
@Component({
  selector: 'transactions-search',
  imports: [Input, TranslocoDirective],
  template: `
    <input
      *transloco="let t; prefix: 'finances.sec-transactions'"
      class="w-full"
      type="search"
      vxInput
      [attr.aria-activedescendant]="activeDescendant()"
      [attr.aria-controls]="controls()"
      [attr.aria-label]="t('search-placeholder')"
      [placeholder]="t('search-placeholder')"
      [value]="text()"
      (input)="onInput($event)"
      (keydown)="onKeydown($event)"
    />
  `,
  host: { class: 'block max-w-64 min-w-40 flex-1' },
})
export class TransactionsSearch {
  private readonly filters = inject(TransactionsStore).filters;

  /** Id of the results list the search field drives. */
  readonly controls = input<string>();
  /** Id of the highlighted result. */
  readonly activeDescendant = input<string | null>();

  /** Arrow keys and Enter, forwarded to the results; focus stays here. */
  readonly navigate = output<KeyboardEvent>();

  private readonly description = computed(
    () => this.filters.value().description
  );
  /** What is typed; keeps trailing spaces while the filter is applied. */
  protected readonly text = linkedSignal<string, string>({
    source: this.description,
    computation: (value, previous) =>
      previous && previous.value.trim() === value ? previous.value : value,
  });

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected onInput(event: Event) {
    this.text.set((event.target as HTMLInputElement).value);
    clearTimeout(this.timer);
    this.timer = setTimeout(
      () => this.filters.set({ description: this.text() }),
      SEARCH_DEBOUNCE
    );
  }

  protected onKeydown(event: KeyboardEvent) {
    if (['ArrowDown', 'ArrowUp', 'Enter'].includes(event.key)) {
      this.navigate.emit(event);
    }
  }
}
