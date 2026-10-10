import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { KbdComponent } from '@eam-js/components/kbd';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { Select } from '@eam-js/components/select';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteDto } from '@eam-js/notes/api';
import { NotesWorkspaceRepository } from '@eam-js/notes/data-access';
import { displayName } from '../model/display-name';
import { EXPIRY_OPTIONS } from '../model/note-meta';
import { CaptureService } from '../state/capture-service';

type Destination = 'inbox' | 'scratch' | 'append';

const DESTINATION_KEY = 'eam-notes.capture-destination';

/**
 * Text box to jot something down in seconds. Enter saves, Shift+Enter adds a
 * line; `#tags` are picked up automatically.
 */
@Component({
  selector: 'capture-box',
  imports: [
    RouterLink,
    TranslocoDirective,
    Button,
    Icon,
    KbdComponent,
    LoadingButtonDirective,
    Select,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <div
        class="bg-card focus-within:border-primary flex flex-col rounded-xl border shadow-sm transition-colors"
      >
        <textarea
          #textarea
          class="max-h-80 min-h-12 resize-none bg-transparent px-4 pt-3 text-base outline-none"
          rows="1"
          [attr.aria-label]="t('capture.placeholder')"
          [placeholder]="t('capture.placeholder')"
          [value]="text()"
          (input)="onInput($any($event.target))"
          (keydown.enter)="onEnter($any($event))"
          (keydown.escape)="cancelled.emit()"
        ></textarea>

        <div class="flex flex-wrap items-center gap-1 px-2 pt-1 pb-2">
          <div class="bg-muted flex rounded-md p-0.5" role="radiogroup">
            @for (option of destinations; track option) {
              <button
                class="rounded px-2 py-1 text-xs"
                role="radio"
                type="button"
                [attr.aria-checked]="destination() === option"
                [class.bg-background]="destination() === option"
                [class.shadow-sm]="destination() === option"
                (click)="setDestination(option)"
              >
                {{ t('capture.to-' + option) }}
              </button>
            }
          </div>

          @if (destination() === 'scratch') {
            <select
              class="bg-background rounded-md border px-1.5 py-1 text-xs"
              [attr.aria-label]="t('capture.expires')"
              [value]="hours()"
              (change)="hours.set(+$any($event.target).value)"
            >
              @for (option of expiryOptions; track option.hours) {
                <option [value]="option.hours">
                  {{ t('capture.expires-in', { time: t(option.key) }) }}
                </option>
              }
            </select>
          }
          @if (destination() === 'append') {
            <eamx-select
              bindLabel="label"
              bindValue="id"
              class="w-64"
              [items]="pageNotes()"
              [placeholder]="t('capture.append-to')"
              [(value)]="appendTo"
            />
          }

          <span class="grow"></span>
          @if (saved(); as saved) {
            <a
              class="text-primary flex items-center gap-1 text-xs"
              [routerLink]="['/notes/n', saved.id]"
            >
              <eamx-icon size="xs">check</eamx-icon>
              {{ t('capture.saved') }}
            </a>
          } @else {
            <span class="eamx-text-muted-xs hidden items-center gap-1 sm:flex">
              <eamx-kbd size="xs">Enter</eamx-kbd> {{ t('capture.save-hint') }}
            </span>
          }
          <button
            eamxButton
            size="sm"
            [disabled]="!canSave()"
            [loading]="saving()"
            (click)="save(false)"
          >
            {{ t('capture.save') }}
          </button>
        </div>
      </div>
    </ng-container>
  `,
})
export class CaptureBox {
  /** Open the note after saving (Ctrl+Enter always opens it). */
  readonly openAfterSave = input(false);
  readonly captured = output<NoteDto>();
  readonly cancelled = output<void>();

  private readonly service = inject(CaptureService);
  private readonly repository = inject(NotesWorkspaceRepository);
  private readonly textarea =
    viewChild.required<ElementRef<HTMLTextAreaElement>>('textarea');

  protected readonly destinations: Destination[] = [
    'inbox',
    'scratch',
    'append',
  ];
  protected readonly expiryOptions = EXPIRY_OPTIONS;

  protected readonly text = signal('');
  protected readonly destination = signal<Destination>(loadDestination());
  protected readonly hours = signal(24);
  protected readonly appendTo = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saved = signal<NoteDto | null>(null);

  private readonly pagesQuery = injectQuery(() => ({
    ...this.repository.summaries({ type: 'PAGE' }),
    enabled: this.destination() === 'append',
  }));
  protected readonly pageNotes = computed(() =>
    (this.pagesQuery.data()?.data ?? []).map(note => ({
      id: note.id,
      label: displayName(note.name) || '—',
    }))
  );

  protected readonly canSave = computed(
    () =>
      this.text().trim().length > 0 &&
      !this.saving() &&
      (this.destination() !== 'append' || !!this.appendTo())
  );

  focus() {
    this.textarea().nativeElement.focus();
  }

  protected onInput(textarea: HTMLTextAreaElement) {
    this.text.set(textarea.value);
    this.saved.set(null);
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  protected onEnter(event: KeyboardEvent) {
    if (event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.save(event.ctrlKey || event.metaKey);
  }

  protected setDestination(destination: Destination) {
    this.destination.set(destination);
    try {
      localStorage.setItem(DESTINATION_KEY, destination);
    } catch {
      // optional
    }
  }

  protected async save(open: boolean) {
    if (!this.canSave()) {
      return;
    }
    this.saving.set(true);
    try {
      const destination = this.destination();
      const note = await this.service.capture(
        this.text(),
        destination === 'append'
          ? { kind: 'append', noteId: this.appendTo()! }
          : destination === 'scratch'
            ? { kind: 'scratch', hours: this.hours() }
            : { kind: 'inbox' },
        open || this.openAfterSave()
      );
      if (note) {
        this.text.set('');
        this.textarea().nativeElement.style.height = 'auto';
        this.saved.set(note);
        this.captured.emit(note);
      }
    } finally {
      this.saving.set(false);
    }
  }
}

function loadDestination(): Destination {
  try {
    const value = localStorage.getItem(DESTINATION_KEY);
    return value === 'scratch' || value === 'append' ? value : 'inbox';
  } catch {
    return 'inbox';
  }
}
