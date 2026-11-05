import { Component, input, output } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { DateTimeDisplayComponent } from '@vuestra/components/date-time-display';
import { Icon } from '@vuestra/components/icon';
import { VpEditorView } from '@vuestra/pro/text-editor';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteDto } from '@vuestra/notes/api';

@Component({
  selector: 'note-card',
  imports: [
    TranslocoDirective,
    Button,
    DateTimeDisplayComponent,
    VpEditorView,
    Icon,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'notes'">
      <div class="flex items-start gap-2">
        <div class="flex min-w-0 grow flex-col">
          <span class="truncate font-bold">{{ note().name }}</span>
          <vx-date-time
            class="text-muted-foreground text-xs"
            [date]="note().updated || note().created"
          />
        </div>

        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('edit')"
          [disabled]="disabled()"
          (click)="edit.emit()"
        >
          <vx-icon>edit</vx-icon>
        </button>
        <button
          size="icon-s"
          variant="none"
          vxButton
          [attr.aria-label]="t('delete')"
          [disabled]="disabled()"
          (click)="delete.emit()"
        >
          <vx-icon>delete</vx-icon>
        </button>
      </div>

      @if (note().content; as content) {
        <vp-editor-view class="mt-2 block" [content]="content" />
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
