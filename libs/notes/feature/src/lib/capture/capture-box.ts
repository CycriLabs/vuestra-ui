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
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { KbdComponent } from '@vuestra/components/kbd';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { SelectButtonImports } from '@vuestra/components/select-button';
import { Textarea } from '@vuestra/components/textarea';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteDto } from '@vuestra/notes/api';
import { NotesWorkspaceRepository } from '@vuestra/notes/data-access';
import { displayName } from '../model/display-name';
import { DEFAULT_SCRATCH_HOURS, EXPIRY_OPTIONS } from '../model/note-meta';
import { CaptureService } from '../state/capture-service';

type Destination = 'inbox' | 'scratch' | 'append';

const DESTINATION_KEY = 'vuestra-notes.capture-destination';

/**
 * Text box to jot something down in seconds. Enter saves, Ctrl+Enter saves
 * and opens the note, Shift+Enter adds a line; `#tags` are picked up
 * automatically.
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
    SelectLabelDef,
    SelectOptionDef,
    SelectButtonImports,
    Textarea,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <textarea
        #textarea
        class="max-h-80 resize-none"
        rows="2"
        vxTextarea
        [attr.aria-label]="t('capture.placeholder')"
        [placeholder]="t('capture.placeholder')"
        [value]="text()"
        (input)="onInput($any($event.target).value)"
        (keydown)="onKeydown($event)"
        (keydown.escape)="cancelled.emit()"
      ></textarea>

      <div class="flex flex-wrap items-center gap-2">
        <vx-select-button
          size="sm"
          [attr.aria-label]="t('capture.destination')"
          [value]="destination()"
          (valueChange)="setDestination($event)"
        >
          @for (option of destinations; track option) {
            <vx-select-button-option [value]="option">
              {{ t('capture.to-' + option) }}
            </vx-select-button-option>
          }
        </vx-select-button>

        @if (destination() === 'scratch') {
          <vx-select
            bindValue="hours"
            class="w-48"
            [ariaLabel]="t('capture.expires')"
            [clearable]="false"
            [items]="expiryOptions"
            [searchable]="false"
            [(value)]="hours"
          >
            <ng-template let-option vxSelectLabel>
              {{ t('capture.expires-in', { time: t(option.key) }) }}
            </ng-template>
            <ng-template let-option vxSelectOption>
              {{ t('capture.expires-in', { time: t(option.key) }) }}
            </ng-template>
          </vx-select>
        }
        @if (destination() === 'append') {
          <vx-select
            bindLabel="label"
            bindValue="id"
            class="w-64"
            [ariaLabel]="t('capture.append-to')"
            [items]="pageNotes()"
            [placeholder]="t('capture.append-to')"
            [(value)]="appendTo"
          />
        }
      </div>

      <div class="flex items-center justify-end gap-2">
        @if (saved(); as saved) {
          <a
            class="text-primary flex items-center gap-1 text-xs"
            [routerLink]="['/notes/n', saved.id]"
          >
            <vx-icon size="xs">check</vx-icon>
            {{ t('capture.saved') }}
          </a>
        } @else {
          <span
            class="text-muted-foreground hidden items-center gap-1 text-xs sm:flex"
          >
            <vx-kbd size="xs">Enter</vx-kbd> {{ t('capture.save-hint') }}
          </span>
        }
        <button
          size="sm"
          vxButton
          [disabled]="!canSave()"
          [loading]="saving()"
          (click)="save(false)"
        >
          {{ t('capture.save') }}
        </button>
      </div>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-2' },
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
  protected readonly hours = signal<number | null>(DEFAULT_SCRATCH_HOURS);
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

  protected onInput(value: string) {
    this.text.set(value);
    this.saved.set(null);
  }

  /** Enter saves, Ctrl+Enter saves and opens, Shift+Enter adds a line. */
  protected onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) {
      return;
    }
    event.preventDefault();
    this.save(event.ctrlKey || event.metaKey);
  }

  protected setDestination(destination: Destination | null) {
    if (!destination) {
      return;
    }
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
            ? { kind: 'scratch', hours: this.hours() ?? undefined }
            : { kind: 'inbox' },
        open || this.openAfterSave()
      );
      if (note) {
        this.text.set('');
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
