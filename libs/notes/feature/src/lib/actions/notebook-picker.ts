import { ActiveDescendantKeyManager, Highlightable } from '@angular/cdk/a11y';
import {
  afterNextRender,
  Component,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  signal,
  untracked,
  viewChildren,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { fuzzyScore } from '../model/highlight';
import { injectNotebooks, notebookPath } from '../state/inject-notebooks';

export interface NotebookPickerData {
  current: string | null;
}

/** `null` = no notebook (inbox); closing without choice yields `undefined`. */
export type NotebookPickerResult = string | null;

interface Option {
  id: string | null;
  label: string;
  color: string | null;
}

/** An option of the picker, highlighted by the key manager. */
@Directive({
  selector: '[notebookOption]',
  host: {
    '[attr.id]': "'notebook-option-' + (option().id ?? 'inbox')",
    '[class.bg-muted]': 'active()',
  },
  exportAs: 'notebookOption',
})
export class NotebookOption implements Highlightable {
  readonly option = input.required<Option>({ alias: 'notebookOption' });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly active = signal(false);

  setActiveStyles() {
    this.active.set(true);
  }

  setInactiveStyles() {
    this.active.set(false);
  }

  getLabel() {
    return this.option().label;
  }

  scrollIntoView() {
    this.host.nativeElement.scrollIntoView({ block: 'nearest' });
  }
}

@Component({
  selector: 'notebook-picker',
  imports: [
    TranslocoDirective,
    AutofocusDirective,
    DialogImports,
    Icon,
    Input,
    NotebookOption,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <h2 eamx-dialog-title icon="drive_file_move">{{ t('move.title') }}</h2>
      <div class="flex flex-col gap-2" eamx-dialog-content>
        <input
          aria-controls="notebook-options"
          eamxAutofocus
          eamxInput
          [attr.aria-activedescendant]="activeId()"
          [attr.aria-label]="t('move.filter')"
          [placeholder]="t('move.filter')"
          [value]="query()"
          (input)="onInput($any($event.target).value)"
          (keydown)="onKeydown($event)"
        />
        <div
          class="flex max-h-80 flex-col overflow-y-auto"
          id="notebook-options"
          role="listbox"
        >
          @for (option of options(); track option.id) {
            <button
              #item="notebookOption"
              class="hover:bg-muted flex items-center gap-2 rounded-md px-2 py-2 text-left text-sm"
              role="option"
              tabindex="-1"
              type="button"
              [attr.aria-selected]="item.active()"
              [notebookOption]="option"
              (click)="choose(option)"
            >
              @if (option.id) {
                <span
                  class="size-2.5 rounded-full"
                  [style.background]="option.color"
                ></span>
              } @else {
                <eamx-icon size="s">inbox</eamx-icon>
              }
              <span class="grow truncate">{{
                option.id ? option.label : t('views.inbox')
              }}</span>
              @if (option.id === data.current) {
                <eamx-icon size="s">check</eamx-icon>
              }
            </button>
          }
        </div>
      </div>
    </ng-container>
  `,
})
export class NotebookPicker {
  protected readonly data = inject<NotebookPickerData>(DIALOG_DATA);
  private readonly dialogRef =
    inject<DialogRef<NotebookPickerResult>>(DialogRef);
  private readonly notebooks = injectNotebooks();

  private readonly injector = inject(Injector);

  protected readonly query = signal('');
  protected readonly activeId = signal<string | null>(null);

  protected readonly options = computed<Option[]>(() => {
    const byId = this.notebooks.byId();
    const all: Option[] = [
      { id: null, label: '', color: null },
      ...this.notebooks.list().map(n => ({
        id: n.id,
        label: notebookPath(n, byId),
        color: n.color,
      })),
    ];
    const query = this.query().trim();
    if (!query) {
      return all.sort((a, b) => a.label.localeCompare(b.label));
    }
    return all
      .filter(o => o.id)
      .map(o => ({ o, score: fuzzyScore(o.label, query) }))
      .filter(({ score }) => score >= 0)
      .sort((a, b) => b.score - a.score)
      .map(({ o }) => o);
  });

  private readonly items = viewChildren(NotebookOption);
  private readonly keyManager = new ActiveDescendantKeyManager(
    this.items,
    this.injector
  ).withWrap();

  constructor() {
    this.keyManager.change.pipe(takeUntilDestroyed()).subscribe(() => {
      const item = this.keyManager.activeItem;
      this.activeId.set(
        item ? `notebook-option-${item.option().id ?? 'inbox'}` : null
      );
      item?.scrollIntoView();
    });
    // the first match is active, so Enter picks it right away
    effect(() => {
      this.items();
      untracked(() =>
        afterNextRender(() => this.keyManager.setFirstItemActive(), {
          injector: this.injector,
        })
      );
    });
  }

  protected onInput(value: string) {
    this.query.set(value);
  }

  protected onKeydown(event: KeyboardEvent) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      this.keyManager.onKeydown(event);
      return;
    }
    if (event.key === 'Enter') {
      const option = this.keyManager.activeItem?.option();
      if (option) {
        this.choose(option);
      }
    } else if (event.key === 'Escape') {
      this.dialogRef.close();
    } else {
      return;
    }
    event.preventDefault();
  }

  protected choose(option: Option) {
    this.dialogRef.close(option.id);
  }
}
