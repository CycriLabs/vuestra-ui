import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { from, switchMap, timer } from 'rxjs';
import { Button } from '../button';
import { DIALOG_DATA, DialogRef } from '../dialog';
import { Icon } from '../icon';
import { KbdComponent } from '../kbd';
import { CommandHighlight } from './command-highlight';
import { CommandItem } from './models';
import { COMMAND_CLIENT } from './providers';

/** Waits for typing to pause before searching. */
export const COMMAND_SEARCH_DEBOUNCE_MS = 150;

export interface CommandDialogData {
  /** Shown while the search field is empty. */
  quickLinks?: TemplateRef<unknown>;
}

interface CommandEntry {
  item: CommandItem;
  index: number;
}

interface CommandGroup {
  label: string;
  entries: CommandEntry[];
}

let nextId = 0;

/**
 * The content of the command bar dialog: a search field that controls a list
 * of results (combobox pattern). The active result is announced through
 * `aria-activedescendant`, so focus stays in the field while moving through
 * the results with the arrow keys.
 */
@Component({
  selector: 'vx-command-dialog',
  imports: [
    Button,
    CommandHighlight,
    Icon,
    KbdComponent,
    NgTemplateOutlet,
    TranslocoPipe,
  ],
  template: `
    <div class="flex items-center gap-2 border-b px-3">
      <vx-icon aria-hidden="true" class="text-muted-foreground">search</vx-icon>
      <input
        #input
        aria-autocomplete="list"
        autocomplete="off"
        class="placeholder:text-muted-foreground h-12 min-w-0 grow bg-transparent text-base outline-none"
        data-test="command-input"
        maxlength="100"
        role="combobox"
        spellcheck="false"
        type="text"
        [attr.aria-activedescendant]="activeId()"
        [attr.aria-controls]="listId"
        [attr.aria-expanded]="entries().length > 0"
        [attr.aria-label]="'commandBar.label' | transloco"
        [placeholder]="'commandBar.placeholder' | transloco"
        [value]="query()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
      />
      @if (query()) {
        <button
          size="icon-xs"
          type="button"
          variant="none"
          vx-button
          [attr.aria-label]="'commandBar.clear' | transloco"
          (click)="clear()"
        >
          <vx-icon>close</vx-icon>
        </button>
      }
    </div>

    <div class="max-h-[min(28rem,60dvh)] overflow-y-auto p-2">
      <ul
        role="listbox"
        [attr.aria-label]="'commandBar.results' | transloco"
        [hidden]="!entries().length"
        [id]="listId"
      >
        @for (group of groups(); track group.label) {
          <li role="presentation">
            @if (group.label) {
              <div
                class="text-muted-foreground px-2 pt-2 pb-1 text-xs font-medium"
                [id]="groupId($index)"
              >
                {{ group.label | transloco }}
              </div>
            }
            <ul
              role="group"
              [attr.aria-labelledby]="group.label ? groupId($index) : null"
            >
              @for (entry of group.entries; track entry.item.id) {
                <!-- focus stays in the search field (aria-activedescendant), which handles the keys -->
                <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
                <li
                  class="flex cursor-pointer items-center gap-3 rounded-(--command-bar-item-radius) px-2 py-2 aria-selected:bg-(--command-bar-item-active-background)"
                  data-test="command-option"
                  role="option"
                  [attr.aria-selected]="entry.index === activeIndex()"
                  [id]="optionId(entry.index)"
                  (click)="pick(entry.item)"
                  (mousemove)="activeIndex.set(entry.index)"
                >
                  <vx-icon aria-hidden="true" class="text-muted-foreground">
                    {{ entry.item.icon ?? (entry.item.url ? 'link' : 'bolt') }}
                  </vx-icon>
                  <span class="flex min-w-0 grow flex-col">
                    <vx-command-highlight
                      class="truncate text-sm"
                      [query]="query()"
                      [text]="entry.item.title | transloco"
                    />
                    @if (entry.item.description) {
                      <span
                        class="text-muted-foreground truncate text-xs"
                        data-test="description"
                      >
                        {{ entry.item.description | transloco }}
                      </span>
                    }
                  </span>
                </li>
              }
            </ul>
          </li>
        }
      </ul>

      @if (!searchedQuery()) {
        @if (data?.quickLinks; as quickLinks) {
          <ng-container [ngTemplateOutlet]="quickLinks" />
        }
      } @else if (results.error()) {
        <p class="text-destructive p-3 text-center text-sm" data-test="error">
          {{ 'commandBar.error' | transloco }}
        </p>
      } @else if (!entries().length) {
        <p
          class="text-muted-foreground p-3 text-center text-sm"
          data-test="empty"
        >
          {{
            (results.isLoading() ? 'commandBar.searching' : 'commandBar.empty')
              | transloco: { query: searchedQuery() }
          }}
        </p>
      }
    </div>

    <footer
      aria-hidden="true"
      class="text-muted-foreground flex flex-wrap items-center gap-4 border-t px-3 py-2 text-xs"
    >
      <span class="flex items-center gap-1">
        <vx-kbd size="xs">↵</vx-kbd>{{ 'commandBar.select' | transloco }}
      </span>
      <span class="flex items-center gap-1">
        <vx-kbd size="xs">↑</vx-kbd><vx-kbd size="xs">↓</vx-kbd>
        {{ 'commandBar.navigate' | transloco }}
      </span>
      <span class="flex items-center gap-1">
        <vx-kbd size="xs">Esc</vx-kbd>{{ 'commandBar.close' | transloco }}
      </span>
    </footer>

    <div aria-live="polite" class="sr-only" data-test="status">
      @if (searchedQuery() && !results.isLoading()) {
        {{
          (results.error()
            ? 'commandBar.error'
            : entries().length
              ? 'commandBar.count'
              : 'commandBar.empty'
          ) | transloco: { count: entries().length, query: searchedQuery() }
        }}
      }
    </div>
  `,
  host: { class: 'vx-command-bar flex flex-col' },
})
export class CommandDialog {
  private readonly client = inject(COMMAND_CLIENT);
  private readonly router = inject(Router);
  private readonly dialogRef = inject(DialogRef);
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly input =
    viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly data = inject<CommandDialogData | null>(DIALOG_DATA, {
    optional: true,
  });
  protected readonly listId = `vx-command-list-${nextId++}`;
  protected readonly query = signal('');
  protected readonly searchedQuery = computed(() => this.query().trim());

  protected readonly results = rxResource({
    params: () => this.searchedQuery() || undefined,
    stream: ({ params }) =>
      timer(COMMAND_SEARCH_DEBOUNCE_MS).pipe(
        switchMap(() => from(this.client.search({ query: params })))
      ),
  });

  /**
   * The last results stay while the next search runs (the resource drops its
   * value when the query changes), so the list doesn't empty and jump while
   * typing.
   */
  private readonly items = linkedSignal({
    source: () => ({
      status: this.results.status(),
      items: this.results.hasValue() ? this.results.value() : undefined,
    }),
    computation: ({ status, items }, previous?: { value: CommandItem[] }) =>
      items ?? (status === 'loading' ? (previous?.value ?? []) : []),
  });

  /** The results in the order they are shown, i.e. grouped. */
  protected readonly groups = computed<CommandGroup[]>(() => {
    const items = this.items();
    const groups = new Map<string, CommandItem[]>();
    for (const item of items) {
      const label = item.group ?? '';
      groups.set(label, [...(groups.get(label) ?? []), item]);
    }
    let index = 0;
    return [...groups].map(([label, groupItems]) => ({
      label,
      entries: groupItems.map(item => ({ item, index: index++ })),
    }));
  });
  protected readonly entries = computed(() =>
    this.groups().flatMap(group => group.entries)
  );
  /** Starts at the first result whenever the results change. */
  protected readonly activeIndex = linkedSignal({
    source: this.entries,
    computation: () => 0,
  });
  protected readonly activeId = computed(() =>
    this.entries().length ? this.optionId(this.activeIndex()) : null
  );

  constructor() {
    afterRenderEffect(() => {
      const id = this.activeId();
      if (id) {
        this.element
          .querySelector(`#${id}`)
          ?.scrollIntoView?.({ block: 'nearest' });
      }
    });
  }

  protected optionId(index: number): string {
    return `${this.listId}-option-${index}`;
  }

  protected groupId(index: number): string {
    return `${this.listId}-group-${index}`;
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.entries().length;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
        event.preventDefault();
        if (count) {
          const step = event.key === 'ArrowDown' ? 1 : -1;
          this.activeIndex.update(index => (index + step + count) % count);
        }
        break;
      case 'Enter': {
        event.preventDefault();
        const entry = this.entries()[this.activeIndex()];
        if (entry) {
          this.pick(entry.item);
        }
        break;
      }
    }
  }

  protected clear(): void {
    this.query.set('');
    this.input().nativeElement.focus();
  }

  protected pick(item: CommandItem): void {
    this.dialogRef.close();
    if (item.url) {
      void this.router.navigateByUrl(item.url);
    }
    item.run?.();
  }
}
