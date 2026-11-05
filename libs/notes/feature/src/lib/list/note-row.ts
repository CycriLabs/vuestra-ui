import { Highlightable } from '@angular/cdk/a11y';
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@vuestra/components/icon';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { NotebookDto, NoteSummaryDto } from '@vuestra/notes/api';
import { displayName } from '../model/display-name';
import { NOTE_DRAG_TYPE } from '../model/drag';
import { highlight } from '../model/highlight';
import { parseDate, relativeTime, typeIcon } from '../model/note-meta';

/**
 * A note in a list: title, excerpt, tags and where it lives. Rows are links,
 * so they work with keyboard, middle-click and drag & drop onto notebooks.
 */
@Component({
  selector: 'note-row',
  imports: [RouterLink, TranslocoDirective, Icon, Tag],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <a
        class="hover:bg-muted focus-visible:bg-muted text-foreground flex items-start gap-3 rounded-lg px-3 py-2.5 outline-none"
        draggable="true"
        [class.bg-muted]="highlighted()"
        [routerLink]="['/notes/n', note().id]"
        (dragstart)="onDragStart($event)"
      >
        <vx-icon class="text-muted-foreground mt-0.5 shrink-0" size="s">{{
          icon()
        }}</vx-icon>
        <span class="flex min-w-0 grow flex-col gap-0.5">
          <span class="flex items-center gap-2">
            <span class="truncate font-medium">
              @for (part of title(); track $index) {
                @if (part.match) {
                  <mark class="bg-warning-200 rounded-sm text-inherit">{{
                    part.text
                  }}</mark>
                } @else {
                  {{ part.text }}
                }
              } @empty {
                <span class="text-muted-foreground">{{ t('untitled') }}</span>
              }
            </span>
            @if (note().pinned) {
              <vx-icon class="text-muted-foreground" size="xs">keep</vx-icon>
            }
            @if (expires(); as expires) {
              <vx-tag class="shrink-0" prependIcon="timer" variant="warning">
                {{ expires }}
              </vx-tag>
            }
          </span>
          @if (!compact() && excerpt().length) {
            <span class="text-muted-foreground line-clamp-2 text-sm">
              @for (part of excerpt(); track $index) {
                @if (part.match) {
                  <mark class="bg-warning-200 rounded-sm text-inherit">{{
                    part.text
                  }}</mark>
                } @else {
                  {{ part.text }}
                }
              }
            </span>
          }
          @if (!compact() && (notebook() || tags().length)) {
            <span class="flex flex-wrap items-center gap-1.5 text-xs">
              @if (notebook(); as notebook) {
                <span class="text-muted-foreground flex items-center gap-1">
                  <span
                    class="size-2 rounded-full"
                    [style.background]="notebook.color"
                  ></span>
                  {{ notebook.name }}
                </span>
              }
              @for (tag of tags(); track tag) {
                <span class="text-primary">#{{ tag }}</span>
              }
            </span>
          }
        </span>
        <span class="text-muted-foreground shrink-0 pt-0.5 text-xs">{{
          updated()
        }}</span>
      </a>
    </ng-container>
  `,
  host: {
    class: 'block',
    '[attr.id]': 'id() || null',
  },
})
export class NoteRow implements Highlightable {
  readonly note = input.required<NoteSummaryDto>();
  readonly notebooks = input<Map<string, NotebookDto>>(new Map());
  readonly terms = input<string[]>([]);
  readonly compact = input(false);
  /** For `aria-activedescendant` when used with a key manager. */
  readonly id = input('');

  private readonly transloco = inject(TranslocoService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly highlighted = signal(false);

  protected readonly icon = computed(() => typeIcon(this.note().type));
  protected readonly tags = computed(() => this.note().tags ?? []);
  protected readonly title = computed(() =>
    highlight(displayName(this.note().name), this.terms())
  );
  protected readonly excerpt = computed(() =>
    highlight(this.note().excerpt ?? '', this.terms())
  );
  protected readonly notebook = computed(() => {
    const id = this.note().notebookId;
    return id ? this.notebooks().get(id) : undefined;
  });
  protected readonly updated = computed(() => {
    const date = parseDate(this.note().updated);
    return date ? relativeTime(date, this.transloco.getActiveLang()) : '';
  });
  protected readonly expires = computed(() => {
    const date = parseDate(this.note().expiresAt);
    return date ? relativeTime(date, this.transloco.getActiveLang()) : null;
  });

  setActiveStyles() {
    this.highlighted.set(true);
  }

  setInactiveStyles() {
    this.highlighted.set(false);
  }

  getLabel() {
    return displayName(this.note().name);
  }

  scrollIntoView() {
    this.host.nativeElement.scrollIntoView({ block: 'nearest' });
  }

  protected onDragStart(event: DragEvent) {
    event.dataTransfer?.setData(NOTE_DRAG_TYPE, this.note().id);
    event.dataTransfer?.setData(
      'text/plain',
      displayName(this.note().name) || this.note().id
    );
  }
}
