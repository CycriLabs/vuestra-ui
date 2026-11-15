import {
  Component,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  model,
} from '@angular/core';
import { Input } from '../input';
import { SEARCH_DEBOUNCE } from './filter-definitions';

/**
 * The search field of `vx-filter-bar`: applies the typed text after a pause,
 * trimmed, and shows the value when it changes otherwise, e.g. when the
 * filters are cleared.
 */
@Component({
  selector: 'vx-filter-search',
  imports: [Input],
  template: `
    <input
      class="w-full"
      type="search"
      vxInput
      [attr.aria-label]="label()"
      [placeholder]="placeholder()"
      [value]="text()"
      (input)="onInput($event)"
    />
  `,
  host: { class: 'block max-w-64 min-w-40 flex-1' },
})
export class FilterSearch {
  readonly label = input.required<string>();
  readonly placeholder = input('');
  readonly debounce = input(SEARCH_DEBOUNCE);
  /** The applied search, trimmed. */
  readonly value = model('');

  /** What is typed; keeps trailing spaces while the value is applied. */
  protected readonly text = linkedSignal<string, string>({
    source: this.value,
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
      () => this.value.set(this.text().trim()),
      this.debounce()
    );
  }
}
