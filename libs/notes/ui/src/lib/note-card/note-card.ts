import { Component, input, output } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { Icon } from '@eam-js/components/icon';
import { EditorView } from '@eam-js/components/text-editor';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteDto } from '@eam-js/notes/api';

@Component({
  selector: 'note-card',
  imports: [
    TranslocoDirective,
    Button,
    DateTimeDisplayComponent,
    EditorView,
    Icon,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notes'">
      <div class="flex items-start gap-2">
        <div class="flex min-w-0 grow flex-col">
          <span class="eamx-text-bold truncate">{{ note().name }}</span>
          <eamx-date-time
            class="eamx-text-muted-xs"
            [date]="note().updated || note().created"
          />
        </div>

        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('edit')"
          [disabled]="disabled()"
          (click)="edit.emit()"
        >
          <eamx-icon>edit</eamx-icon>
        </button>
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('delete')"
          [disabled]="disabled()"
          (click)="delete.emit()"
        >
          <eamx-icon>delete</eamx-icon>
        </button>
      </div>

      @if (note().content; as content) {
        <eamx-editor-view class="mt-2 block" [content]="content" />
      }
    </ng-container>
  `,
  host: {
    class: 'block rounded-md border p-3',
  },
})
export class NoteCard {
  readonly note = input.required<NoteDto>();
  readonly disabled = input(false);

  readonly edit = output<void>();
  readonly delete = output<void>();
}
