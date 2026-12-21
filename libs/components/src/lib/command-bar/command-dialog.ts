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
import { TranslocoPipe, TranslocoService } from '@vuestra/core/i18n';
import { from, of, switchMap, timer } from 'rxjs';
import { Button } from '../button';
import { DIALOG_DATA, DialogRef } from '../dialog';
import { Icon } from '../icon';
import { Tag } from '../tag';
import { CommandFooter } from './command-footer';
import { CommandTextPipe, translateCommandText } from './command-text';
import { createHelpMode, modeOfHelpItem } from './command-help';
import {
  commandOptionId,
  CommandResults,
  groupCommands,
} from './command-results';
import { CommandItem, CommandMode } from './models';
import { COMMAND_CLIENT, COMMAND_MODES } from './providers';

/** Waits for typing to pause before searching. */
export const COMMAND_SEARCH_DEBOUNCE_MS = 150;

export interface CommandDialogData {
  /** Shown while the search field is empty. */
  quickLinks?: TemplateRef<unknown>;
}

/** A search to run: the default mode (`mode` null) or a mode, and the text. */
interface CommandRequest {
  mode: CommandMode | null;
  query: string;
}

let nextId = 0;

/**
 * The content of the command bar dialog: a search field that controls a list
 * of results (combobox pattern). The active result is announced through
 * `aria-activedescendant`, so focus stays in the field while moving through
 * the results with the arrow keys.
 *
 * A prefix typed as the first character enters its mode (`COMMAND_MODES`),
 * shown as a tag in front of the field; Backspace in the empty field leaves
 * it. With at least one mode, `?` lists the modes.
 */
@Component({
  selector: 'vx-command-dialog',
  imports: [
    Button,
    CommandFooter,
    CommandResults,
    CommandTextPipe,
    Icon,
    NgTemplateOutlet,
    Tag,
    TranslocoPipe,
  ],
  template: `
    <div class="flex items-center gap-2 border-b px-3">
      <vx-icon aria-hidden="true" class="text-muted-foreground">search</vx-icon>
      @if (mode(); as mode) {
        <vx-tag class="shrink-0" data-test="command-mode" [id]="modeId">
          {{ mode.label | vxCommandText }}
        </vx-tag>
      }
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
        [attr.aria-describedby]="mode() ? modeId : null"
        [attr.aria-expanded]="entries().length > 0"
        [attr.aria-label]="'commandBar.label' | transloco"
        [placeholder]="placeholder() | vxCommandText"
        [value]="query()"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
      />
      @if (query() || mode()) {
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
      <vx-command-results
        [activeIndex]="activeIndex()"
        [groups]="groups()"
        [listId]="listId"
        [query]="query()"
        (activated)="activeIndex.set($event)"
        (picked)="pick($event)"
      />
      @if (!request()) {
        @if (mode(); as mode) {
          <p
            class="text-muted-foreground p-3 text-center text-sm"
            data-test="hint"
          >
            {{
              (searchedQuery() || !mode.description
                ? 'commandBar.minLength'
                : mode.description
              ) | vxCommandText: { count: mode.minLength ?? 1 }
            }}
          </p>
        } @else if (data?.quickLinks; as quickLinks) {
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
          {{ emptyKey() | transloco: { query: searchedQuery() } }}
        </p>
      }
    </div>
    <vx-command-footer [hasHelp]="modes.length > 0" [inMode]="!!mode()" />
    <div aria-live="polite" class="sr-only" data-test="status">
      @if (request() && !results.isLoading()) {
        {{
          (results.error()
            ? 'commandBar.error'
            : entries().length
              ? 'commandBar.count'
              : emptyKey()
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
  protected readonly modes = inject(COMMAND_MODES, { optional: true }) ?? [];
  /** The modes a prefix enters; the help only exists next to other modes. */
  private readonly prefixModes = this.modes.length
    ? [this.createHelpMode(), ...this.modes]
    : [];

  protected readonly listId = `vx-command-list-${nextId++}`;
  protected readonly modeId = `${this.listId}-mode`;
  protected readonly mode = signal<CommandMode | null>(null);
  protected readonly query = signal('');
  protected readonly searchedQuery = computed(() => this.query().trim());
  protected readonly placeholder = computed(
    () =>
      this.mode()?.placeholder ??
      (this.mode() || !this.modes.length
        ? 'commandBar.placeholder'
        : 'commandBar.placeholderWithHelp')
  );
  /**
   * The search to run; undefined while nothing is typed in the default mode,
   * or less than the mode's minimum length.
   */
  protected readonly request = computed<CommandRequest | undefined>(() => {
    const mode = this.mode();
    const query = this.searchedQuery();
    const minLength = mode ? (mode.minLength ?? 1) : 1;
    return query.length < minLength ? undefined : { mode, query };
  });
  protected readonly emptyKey = computed(() =>
    this.searchedQuery() ? 'commandBar.empty' : 'commandBar.nothing'
  );
  protected readonly results = rxResource({
    params: () => this.request(),
    stream: ({ params: { mode, query } }) => {
      const debounceMs = mode?.debounceMs ?? COMMAND_SEARCH_DEBOUNCE_MS;
      return (debounceMs ? timer(debounceMs) : of(0)).pipe(
        switchMap(() => from((mode ?? this.client).search({ query })))
      );
    },
  });
  /**
   * The last results stay while the next search of the same mode runs (the
   * resource drops its value when the query changes), so the list doesn't
   * empty and jump while typing.
   */
  private readonly items = linkedSignal({
    source: () => ({
      mode: this.mode(),
      status: this.results.status(),
      items: this.results.hasValue() ? this.results.value() : undefined,
    }),
    computation: (
      { mode, status, items },
      previous?: { source: { mode: CommandMode | null }; value: CommandItem[] }
    ) =>
      items ??
      (status === 'loading' && previous?.source.mode === mode
        ? previous.value
        : []),
  });

  /** The results in the order they are shown, i.e. grouped. */
  protected readonly groups = computed(() => groupCommands(this.items()));
  protected readonly entries = computed(() =>
    this.groups().flatMap(group => group.entries)
  );
  /** Starts at the first result whenever the results change. */
  protected readonly activeIndex = linkedSignal({
    source: this.entries,
    computation: () => 0,
  });
  protected readonly activeId = computed(() =>
    this.entries().length
      ? commandOptionId(this.listId, this.activeIndex())
      : null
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

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const mode = this.mode()
      ? undefined
      : this.prefixModes.find(({ prefix }) => value.startsWith(prefix));
    if (mode) {
      this.enterMode(mode, value.slice(mode.prefix.length));
    } else {
      this.query.set(value);
    }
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
      case 'Backspace':
        if (this.mode() && !this.input().nativeElement.value) {
          event.preventDefault();
          this.mode.set(null);
        }
        break;
    }
  }

  protected clear(): void {
    this.mode.set(null);
    this.setQuery('');
    this.input().nativeElement.focus();
  }

  protected pick(item: CommandItem): void {
    const mode = modeOfHelpItem(item, this.modes);
    if (mode) {
      this.enterMode(mode);
      this.input().nativeElement.focus();
      return;
    }

    this.dialogRef.close();
    if (item.url) {
      void this.router.navigateByUrl(item.url);
    }
    item.run?.();
  }

  private enterMode(mode: CommandMode, query = ''): void {
    this.mode.set(mode);
    this.setQuery(query);
  }

  /** Sets the query and the field, which keeps a typed prefix otherwise. */
  private setQuery(query: string): void {
    this.query.set(query);
    this.input().nativeElement.value = query;
  }

  private createHelpMode(): CommandMode {
    const transloco = inject(TranslocoService);
    return createHelpMode(this.modes, text =>
      translateCommandText(transloco, text)
    );
  }
}
