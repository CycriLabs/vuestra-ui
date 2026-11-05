import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { NotebookDto, NoteSummaryDto } from '@vuestra/notes/api';
import { displayName } from '../model/display-name';
import { NOTE_DRAG_TYPE } from '../model/drag';
import { parseDate, relativeTime, typeIcon } from '../model/note-meta';

/** Compact card of a note for grids on the home view. */
@Component({
  selector: 'note-card-tile',
  imports: [RouterLink, TranslocoDirective, Icon],
  template: `
    <a
      *transloco="let t; prefix: 'notesApp'"
      class="bg-card hover:border-primary focus-visible:border-primary text-foreground flex h-36 flex-col gap-2 rounded-xl border p-4 transition-colors outline-none"
      draggable="true"
      [routerLink]="['/notes/n', note().id]"
      (dragstart)="onDragStart($event)"
    >
      <span class="flex items-center gap-2">
        <vx-icon class="text-muted-foreground" size="s">{{ icon() }}</vx-icon>
        <span class="truncate font-medium">{{ name() || t('untitled') }}</span>
      </span>
      <span class="text-muted-foreground line-clamp-3 grow text-sm">{{
        note().excerpt ?? ''
      }}</span>
      <span class="text-muted-foreground flex items-center gap-2 text-xs">
        @if (notebook(); as notebook) {
          <span
            class="size-2 rounded-full"
            [style.background]="notebook.color"
          ></span>
          <span class="truncate">{{ notebook.name }}</span>
        }
        <span class="ml-auto shrink-0">{{ when() }}</span>
      </span>
    </a>
  `,
  host: { class: 'block' },
})
export class NoteCardTile {
  readonly note = input.required<NoteSummaryDto>();
  readonly notebooks = input<Map<string, NotebookDto>>(new Map());

  private readonly transloco = inject(TranslocoService);

  protected readonly icon = computed(() => typeIcon(this.note().type));
  protected readonly name = computed(() => displayName(this.note().name));
  protected readonly notebook = computed(() => {
    const id = this.note().notebookId;
    return id ? this.notebooks().get(id) : undefined;
  });
  protected readonly when = computed(() => {
    const date = parseDate(this.note().lastVisited ?? this.note().updated);
    return date ? relativeTime(date, this.transloco.getActiveLang()) : '';
  });

  protected onDragStart(event: DragEvent) {
    event.dataTransfer?.setData(NOTE_DRAG_TYPE, this.note().id);
  }
}
