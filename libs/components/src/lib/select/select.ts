import {
  Combobox,
  ComboboxPopup,
  ComboboxWidget,
} from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { CdkConnectedOverlay, OverlayModule } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  contentChild,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
} from '@angular/core';
import { outputFromObservable, toObservable } from '@angular/core/rxjs-interop';
import { FormValueControl } from '@angular/forms/signals';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { debounceTime, defer } from 'rxjs';
import { FormFieldControl } from '../form-field/form-field-control';
import { Icon } from '../icon/icon';
import {
  SelectLabelContext,
  SelectLabelDef,
  SelectOptionContext,
  SelectOptionDef,
} from './select-templates';
import {
  defaultSelectCompare,
  isObject,
  POPUP_POSITIONS,
  readProperty,
  repositionOnGrowth,
  SCROLL_END_THRESHOLD,
  SELECT_CLASSES,
  SelectCompareFn,
  SelectScrollToEndEvent,
  selectTriggerVariants,
  SelectVariants,
} from './select-utils';

@Component({
  selector: 'vx-select',
  imports: [
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Icon,
    Listbox,
    NgTemplateOutlet,
    Option,
    OverlayModule,
    TranslocoPipe,
  ],
  templateUrl: './select.html',
  providers: [{ provide: FormFieldControl, useExisting: Select }],
  host: {
    class: 'block',
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
  },
})
export class Select<T>
  extends FormFieldControl
  implements FormValueControl<T | null>
{
  private readonly injector = inject(Injector);
  private readonly combobox = viewChild.required<Combobox>('combobox');
  private readonly searchInput =
    viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly listbox = viewChild<Listbox<unknown>>('listbox');
  private readonly overlay = viewChild(CdkConnectedOverlay);

  /** Remembers selected items so labels survive when `items` changes. */
  private readonly selectionCache = signal<unknown[]>([]);
  /** Item count for which `scrollToEnd` was already emitted. */
  private lastScrollToEndSize = -1;

  readonly items = input<unknown[]>([]);
  readonly bindLabel = input('');
  readonly bindValue = input('');
  readonly compareWith = input<SelectCompareFn>(defaultSelectCompare);
  readonly placeholder = input('');
  /** Translated text for the search field; "Search…" in the language of the UI by default. */
  readonly searchPlaceholder = input<string>();
  readonly notFoundText = input('No results found');
  readonly loadingText = input('Loading…');
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Show a search field in the popup. When `false`, the list supports type-ahead instead. */
  readonly searchable = input(true, { transform: booleanAttribute });
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  /** Filter `items` client-side by their label while searching. */
  readonly filterLocally = input(true, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Announces the select as required; set by `[formField]`. */
  readonly required = input(false, { transform: booleanAttribute });
  /**
   * Shows the error state regardless of the bound field. Used by wrapping
   * controls (e.g. `vx-collection-select`) that own the `[formField]`.
   */
  readonly forceInvalid = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  readonly size = input<SelectVariants['size']>('default');
  readonly ariaLabel = input<string>();
  /**
   * ID of the element that names the select. Inside a `vx-form-field` it is
   * the field's label by default.
   */
  readonly ariaLabelledBy = input<string | null>();
  readonly labelTemplate = input<TemplateRef<SelectLabelContext>>();
  readonly optionsTemplate = input<TemplateRef<SelectOptionContext>>();

  readonly value = model<T | null>(null);
  readonly expanded = model(false);

  readonly touch = output<void>();
  readonly scrollToEnd = output<SelectScrollToEndEvent>();
  /** Emits the selected item (or items when `multiple`) after user changes. */
  readonly selectedItems = output<unknown>();

  protected readonly query = signal('');
  private readonly searchTerm = signal('');

  /** Debounced search term, emitted while typing and when the popup opens empty. */
  readonly search = outputFromObservable(
    defer(() =>
      toObservable(this.searchTerm, { injector: this.injector })
    ).pipe(debounceTime(200))
  );

  private readonly labelDef = contentChild(SelectLabelDef);
  private readonly optionDef = contentChild(SelectOptionDef);

  protected readonly activeLabelTemplate = computed(
    () => this.labelTemplate() ?? this.labelDef()?.template
  );
  protected readonly activeOptionTemplate = computed(
    () => this.optionsTemplate() ?? this.optionDef()?.template
  );

  protected readonly interactive = computed(
    () => !this.disabled() && !this.readonly()
  );

  /** An explicit `ariaLabel` wins over the label of the form field. */
  protected readonly labelledBy = computed(() =>
    this.ariaLabel() ? null : (this.ariaLabelledBy() ?? this.labelId())
  );
  /** The placeholder names the select only if nothing else does. */
  protected readonly accessibleName = computed(() =>
    this.labelledBy() ? null : this.ariaLabel() || this.placeholder() || null
  );

  protected readonly showInvalid = computed(
    () => this.errorState() || this.forceInvalid()
  );

  protected readonly triggerClass = computed(() =>
    selectTriggerVariants({ size: this.size() })
  );
  protected readonly popupClass = SELECT_CLASSES.popup;
  protected readonly popupPositions = POPUP_POSITIONS;
  protected readonly listboxClass = SELECT_CLASSES.listbox;
  protected readonly optionClass = SELECT_CLASSES.option;

  /** The current value normalized to a list. */
  private readonly values = computed<unknown[]>(() => {
    const value = this.value();
    if (value === null || value === undefined) {
      return [];
    }
    return this.multiple() && Array.isArray(value) ? value : [value];
  });

  /** The items that represent the current value (used for display). */
  protected readonly displayItems = computed(() =>
    this.values().map(value => this.findItem(value) ?? value)
  );

  protected readonly filteredItems = computed(() => {
    const items = this.items() ?? [];
    const query = this.query().trim().toLowerCase();
    if (!query || !this.filterLocally()) {
      return items;
    }
    return items.filter(item =>
      this.labelOf(item).toLowerCase().includes(query)
    );
  });

  private readonly renderedKeys = computed(() =>
    this.filteredItems().map(item => this.keyOf(item))
  );

  /**
   * Keys of the selected options that are currently rendered. The listbox
   * drops values without a matching option, so selections hidden by the
   * search query (or not loaded yet) must not be handed to it.
   */
  protected readonly listboxValue = computed(() =>
    this.values().flatMap(value => {
      const key = this.renderedKeys().find(k => this.compareWith()(k, value));
      return key === undefined ? [] : [key];
    })
  );

  constructor() {
    super();

    afterRenderEffect(() => {
      if (this.expanded()) {
        untracked(() => {
          if (this.items().length === 0) {
            this.searchTerm.set('');
          }
          setTimeout(() => this.searchInput()?.nativeElement.focus());
        });
      }
    });

    // Popup content renders after attach; re-measure so it can flip above.
    afterRenderEffect(onCleanup => {
      const overlayRef = this.overlay()?.overlayRef;
      if (this.expanded() && overlayRef) {
        onCleanup(repositionOnGrowth(overlayRef));
      }
    });

    // Keep the active option in view: on open and during keyboard navigation.
    afterRenderEffect(() => {
      const listbox = this.listbox();
      if (this.expanded() && listbox) {
        listbox.activeDescendant();
        untracked(() => listbox.scrollActiveItemIntoView({ block: 'nearest' }));
      }
    });
  }

  labelOf(item: unknown): string {
    const label = readProperty(item, this.bindLabel());
    if (label !== undefined && label !== null && !isObject(label)) {
      return String(label);
    }
    if (isObject(item) && !this.bindLabel()) {
      return String(item['name'] ?? item['label'] ?? '');
    }
    return item === null || item === undefined ? '' : String(item);
  }

  keyOf(item: unknown): unknown {
    return readProperty(item, this.bindValue());
  }

  /**
   * Focuses the trigger and opens the popup, like a click does. Used by
   * signal forms (e.g. `focusFirstInvalidField`) and label clicks.
   */
  focus(options?: FocusOptions) {
    this.focusTrigger(options);
    if (this.interactive()) {
      this.expanded.set(true);
    }
  }

  close(refocus = false) {
    if (!this.expanded()) {
      return;
    }
    this.expanded.set(false);
    this.touch.emit();
    if (this.query()) {
      this.query.set('');
      this.searchTerm.set('');
    }
    if (refocus) {
      this.focusTrigger();
    }
  }

  private focusTrigger(options?: FocusOptions) {
    this.combobox().element.focus(options);
  }

  protected optionContext(item: unknown, index: number): SelectOptionContext {
    return { $implicit: item, item, index, search: this.query() };
  }

  protected onQueryInput() {
    this.searchTerm.set(this.query());
    this.lastScrollToEndSize = -1;
  }

  protected onTriggerFocusout(event: FocusEvent) {
    if (!this.expanded() && !event.relatedTarget) {
      this.touch.emit();
    }
  }

  protected onBackspace() {
    if (this.multiple() && this.interactive() && !this.expanded()) {
      const items = this.displayItems();
      if (items.length > 0) {
        this.removeItem(items[items.length - 1]);
      }
    }
  }

  protected onListboxChange(keys: unknown[]) {
    const compare = this.compareWith();
    const previous = this.listboxValue();
    const has = (list: unknown[], key: unknown) =>
      list.some(k => compare(k, key));
    if (
      keys.length === previous.length &&
      keys.every(key => has(previous, key))
    ) {
      return;
    }

    if (!this.multiple()) {
      // Explicit single selection toggles; re-picking the current option keeps it.
      if (keys.length > 0) {
        this.commit(keys.slice(-1));
      }
      this.close(true);
      return;
    }

    // Keep selections that are not rendered and preserve the selection order.
    const rendered = this.renderedKeys();
    const kept = this.values().filter(
      value => !has(rendered, value) || has(keys, value)
    );
    const added = keys.filter(key => !has(kept, key));
    this.commit([...kept, ...added]);
  }

  protected onListScroll(event: Event) {
    const element = event.target as HTMLElement;
    const size = this.items().length;
    const atEnd =
      element.scrollTop + element.clientHeight >=
      element.scrollHeight - SCROLL_END_THRESHOLD;
    if (atEnd && size !== this.lastScrollToEndSize) {
      this.lastScrollToEndSize = size;
      this.scrollToEnd.emit({ itemSize: size, searchValue: this.query() });
    }
  }

  protected removeItem(item: unknown, event?: Event) {
    event?.stopPropagation();
    const key = this.keyOf(item);
    this.commit(this.values().filter(value => !this.compareWith()(key, value)));
  }

  protected clear(event: Event) {
    event.stopPropagation();
    this.commit([]);
    this.touch.emit();
  }

  /** Writes listbox keys back into `value` and notifies listeners. */
  private commit(keys: unknown[]) {
    const items = keys.map(key => this.itemForKey(key));
    this.selectionCache.set(items);

    const values = this.bindValue() ? keys : items;
    const next = this.multiple() ? values : (values[0] ?? null);
    this.value.set(next as T | null);
    this.selectedItems.emit(this.multiple() ? items : (items[0] ?? null));
  }

  private itemForKey(key: unknown): unknown {
    const matches = (item: unknown) =>
      this.compareWith()(this.keyOf(item), key);
    return (
      this.items()?.find(matches) ?? this.selectionCache().find(matches) ?? key
    );
  }

  private findItem(value: unknown): unknown {
    const matches = (item: unknown) =>
      this.compareWith()(this.keyOf(item), value);
    return this.items()?.find(matches) ?? this.selectionCache().find(matches);
  }
}
