import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import {
  EXPIRY_OPTIONS,
  expiresIn,
  parseDate,
  relativeTime,
} from '../../model/note-meta';
import { NotesActions } from '../../state/notes-actions';
import { injectCurrentNote } from '../shared/inject-current-note';

/** Explains special states of a note: expiring, archived, trashed, attached. */
@Component({
  selector: 'note-banner',
  imports: [TranslocoDirective, Button, Icon],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      @if (note(); as note) {
        @if (note.status === 'DELETED' || note.status === 'ARCHIVED') {
          <div class="bg-muted flex items-center gap-3 px-4 py-2 text-sm">
            <eamx-icon size="s">{{
              note.status === 'DELETED' ? 'delete' : 'archive'
            }}</eamx-icon>
            <span class="grow">{{
              t(
                note.status === 'DELETED' ? 'banner.trashed' : 'banner.archived'
              )
            }}</span>
            <button
              eamxButton
              size="sm"
              variant="outline"
              (click)="actions.restore(note)"
            >
              {{ t('banner.restore') }}
            </button>
          </div>
        } @else if (expires(); as expires) {
          <div
            class="bg-warning-subtle flex flex-wrap items-center gap-3 px-4 py-2 text-sm"
          >
            <eamx-icon size="s">timer</eamx-icon>
            <span class="grow">{{
              t('banner.expires', { time: expires })
            }}</span>
            <select
              class="bg-background rounded-md border px-2 py-1 text-xs"
              [attr.aria-label]="t('banner.extend')"
              (change)="extend($any($event.target).value)"
            >
              <option value="">{{ t('banner.extend') }}</option>
              @for (option of expiryOptions; track option.hours) {
                <option [value]="option.hours">{{ t(option.key) }}</option>
              }
            </select>
            <button eamxButton size="sm" (click)="actions.keep(note)">
              <eamx-icon size="s">timer_off</eamx-icon>
              {{ t('banner.keep') }}
            </button>
          </div>
        }
        @if (note.businessModule) {
          <div class="bg-info-subtle flex items-center gap-3 px-4 py-2 text-sm">
            <eamx-icon size="s">link</eamx-icon>
            <span>{{
              t('banner.attached', {
                module: note.businessModule,
                type: note.businessType,
              })
            }}</span>
          </div>
        }
      }
    </ng-container>
  `,
})
export class NoteBanner {
  protected readonly actions = inject(NotesActions);
  private readonly transloco = inject(TranslocoService);
  protected readonly note = injectCurrentNote();
  protected readonly expiryOptions = EXPIRY_OPTIONS;

  protected readonly expires = computed(() => {
    const date = parseDate(this.note()?.expiresAt);
    return date ? relativeTime(date, this.transloco.getActiveLang()) : null;
  });

  protected extend(hours: string) {
    const note = this.note();
    if (note && hours) {
      this.actions.update(note, { expiresAt: expiresIn(Number(hours)) });
    }
  }
}
