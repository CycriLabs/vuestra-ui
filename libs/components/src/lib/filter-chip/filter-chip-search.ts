import {
  Combobox,
  ComboboxPopup,
  ComboboxWidget,
} from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  model,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { debounceTime, skip } from 'rxjs';
import { Button } from '../button';
import { Icon } from '../icon';
import { POPUP_POSITIONS, SELECT_CLASSES } from '../select/select-utils';
import { FilterChip } from './filter-chip';
import { FilterOption, filterSummary } from './filter-chip-menu';

/** Delay before a remote search starts, in milliseconds. */
const SEARCH_DEBOUNCE = 200;

/**
 * A search outside of the chip, e.g. in the backend, for lists that are too
 * long to load. The options are then shown as they are.
 */
export interface RemoteSearch<T> {
  /**
   * Called after a pause with what is typed, and with an empty text once the
   * list closes, to replace the options by the matches.
   */
  readonly search: (text: string) => void;
  /** The selected options, as the matches may lack them. */
  readonly selected: () => readonly FilterOption<T>[];
  /** Why there may be no options yet; `null` once they are loaded. */
  readonly status?: () => 'loading' | 'error' | null;
}

/**
 * A filter chip that opens a searchable list of options, for long lists like
 * persons. Picks any number of options, or a single one with
 * `[multiple]="false"`, which closes the list. The group of an option is shown
 * next to its label and is searched as well.
 *
 * @example
 * <vx-filter-chip-search label="Person" [options]="persons" [(selected)]="selectedPersons" />
 */
@Component({
  selector: 'vx-filter-chip-search',
  imports: [
    Button,
    CdkConnectedOverlay,
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    FilterChip,
    Icon,
    Listbox,
    Option,
    TranslocoPipe,
  ],
  template: `
    <button
      #combobox="ngCombobox"
      ngCombobox
      vx-filter-chip
      [active]="selected().length > 0"
      [(expanded)]="expanded"
    >
      {{ label() }}
      @if (summary(); as summary) {
        <span class="font-medium">{{ summary }}</span>
      }
    </button>
    <ng-template
      [cdkConnectedOverlay]="{
        origin: combobox.element,
        usePopover: 'inline',
        positions: positions,
        viewportMargin: 8,
      }"
      [cdkConnectedOverlayDisableClose]="true"
      [cdkConnectedOverlayOpen]="expanded()"
      (detach)="close()"
      (overlayOutsideClick)="close()"
    >
      <ng-template ngComboboxPopup popupType="dialog" [combobox]="combobox">
        <div
          data-test="popup"
          ngComboboxWidget
          role="dialog"
          [attr.aria-label]="label()"
          [class]="popupClass"
        >
          <div class="flex items-center gap-2 border-b px-3">
            <vx-icon class="text-muted-foreground" size="s">search</vx-icon>
            <input
              #searchCombobox="ngCombobox"
              #searchInput
              alwaysExpanded
              autocomplete="off"
              class="placeholder:text-muted-foreground h-9 w-full min-w-0 bg-transparent text-base outline-none md:text-sm"
              ngCombobox
              [attr.aria-label]="'filterChip.search' | transloco"
              [placeholder]="'filterChip.search' | transloco"
              [(value)]="query"
              (keydown.escape)="$event.stopPropagation(); close(true)"
              (keydown.tab)="close()"
            />
          </div>

          <ng-template ngComboboxPopup [combobox]="searchCombobox">
            <div
              #listbox="ngListbox"
              focusMode="activedescendant"
              ngComboboxWidget
              ngListbox
              selectionMode="explicit"
              tabindex="-1"
              [activeDescendant]="listbox.activeDescendant()"
              [attr.aria-label]="label()"
              [class]="listboxClass"
              [multi]="multiple()"
              [value]="listboxValue()"
              (mousedown)="$event.preventDefault()"
              (valueChange)="onListboxChange($event)"
            >
              @for (option of filteredOptions(); track option.value) {
                <div
                  #item="ngOption"
                  ngOption
                  [class]="optionClass"
                  [label]="option.label"
                  [value]="option.value"
                >
                  <span class="min-w-0 flex-1 truncate">{{
                    option.label
                  }}</span>
                  @if (option.group) {
                    <span
                      class="text-muted-foreground max-w-1/2 shrink-0 truncate text-xs"
                    >
                      {{ option.group }}
                    </span>
                  }
                  <vx-icon
                    aria-hidden="true"
                    class="text-primary shrink-0"
                    size="s"
                    [class.invisible]="!item.selected()"
                  >
                    check
                  </vx-icon>
                </div>
              }
            </div>
          </ng-template>

          @if (filteredOptions().length === 0) {
            <div class="text-muted-foreground px-3 py-2 text-sm" role="status">
              {{ status() | transloco }}
            </div>
          }
          @if (selected().length > 0) {
            <div class="border-t p-1">
              <button
                class="w-full justify-start"
                size="sm"
                variant="none"
                vx-button
                (click)="clear()"
              >
                {{ 'filterChip.clear' | transloco }}
              </button>
            </div>
          }
        </div>
      </ng-template>
    </ng-template>
  `,
  host: { class: 'inline-flex' },
})
export class FilterChipSearch<T> {
  private readonly combobox = viewChild.required<Combobox>('combobox');
  private readonly searchInput =
    viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly listbox = viewChild<Listbox<unknown>>('listbox');

  /** Name of the filter, e.g. "Person". */
  readonly label = input.required<string>();
  readonly options = input<readonly FilterOption<T>[]>([]);
  readonly selected = model<readonly T[]>([]);
  /** Any number of options; otherwise picking one replaces the selected. */
  readonly multiple = input(true, { transform: booleanAttribute });
  /** Searches somewhere else than in the options, e.g. in the backend. */
  readonly remote = input<RemoteSearch<T>>();

  protected readonly expanded = signal(false);
  protected readonly query = signal('');
  protected readonly positions = POPUP_POSITIONS;
  protected readonly popupClass = `${SELECT_CLASSES.popup} w-72`;
  protected readonly listboxClass = SELECT_CLASSES.listbox;
  protected readonly optionClass = SELECT_CLASSES.option;

  protected readonly summary = computed(() =>
    filterSummary(
      [...this.options(), ...(this.remote()?.selected() ?? [])],
      this.selected()
    )
  );

  protected readonly filteredOptions = computed(() => {
    const query = this.query().trim().toLowerCase();
    return query && !this.remote()
      ? this.options().filter(option =>
          `${option.label} ${option.group ?? ''}`.toLowerCase().includes(query)
        )
      : this.options();
  });

  /**
   * The selected options that are listed; the listbox drops values without
   * an option, so those hidden by the search must not be handed to it.
   */
  protected readonly listboxValue = computed(() => {
    const listed = new Set(this.filteredOptions().map(option => option.value));
    return this.selected().filter(value => listed.has(value));
  });

  /** Translation key of what is shown instead of options. */
  protected readonly status = computed(() => {
    switch (this.remote()?.status?.()) {
      case 'loading':
        return 'filterChip.loading';
      case 'error':
        return 'filterChip.error';
      default:
        return this.query() ? 'filterChip.noMatches' : 'filterChip.noOptions';
    }
  });

  constructor() {
    toObservable(this.query)
      .pipe(skip(1), debounceTime(SEARCH_DEBOUNCE), takeUntilDestroyed())
      .subscribe(query => this.remote()?.search(query.trim()));

    afterRenderEffect(() => {
      if (this.expanded()) {
        untracked(() =>
          setTimeout(() => this.searchInput()?.nativeElement.focus())
        );
      }
    });

    // keeps the active option in view while navigating with the keyboard
    afterRenderEffect(() => {
      const listbox = this.listbox();
      if (this.expanded() && listbox) {
        listbox.activeDescendant();
        untracked(() => listbox.scrollActiveItemIntoView({ block: 'nearest' }));
      }
    });
  }

  protected close(refocus = false) {
    if (!this.expanded()) {
      return;
    }
    this.expanded.set(false);
    this.query.set('');
    if (refocus) {
      this.combobox().element.focus();
    }
  }

  protected clear() {
    this.selected.set([]);
    this.close(true);
  }

  protected onListboxChange(values: unknown[]) {
    const previous = this.listboxValue();
    if (
      values.length === previous.length &&
      values.every(value => previous.includes(value as T))
    ) {
      return;
    }
    if (!this.multiple()) {
      // picking the selected option again clears the filter
      const picked = values.find(value => !previous.includes(value as T));
      this.selected.set(picked === undefined ? [] : [picked as T]);
      this.close(true);
      return;
    }
    // keeps the selected options hidden by the search, in their order
    const listed = new Set(this.filteredOptions().map(option => option.value));
    const kept = this.selected().filter(
      value => !listed.has(value) || values.includes(value)
    );
    const added = (values as T[]).filter(value => !kept.includes(value));
    this.selected.set([...kept, ...added]);
  }
}
