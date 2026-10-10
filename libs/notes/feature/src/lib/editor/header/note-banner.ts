import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@eam-js/components/select';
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
  imports: [
    TranslocoDirective,
    Button,
    Icon,
    Select,
    SelectLabelDef,
    SelectOptionDef,
  ],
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
            <eamx-select
              bindValue="hours"
              class="w-40"
              [ariaLabel]="t('banner.extend')"
              [clearable]="false"
              [items]="expiryOptions"
              [placeholder]="t('banner.extend')"
              [searchable]="false"
              [value]="extendBy()"
              (valueChange)="extend($event)"
            >
              <ng-template eamxSelectLabel let-option>
                {{ t(option.key) }}
              </ng-template>
              <ng-template eamxSelectOption let-option>
                {{ t(option.key) }}
              </ng-template>
            </eamx-select>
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

  /** The picked extension, shown until the select resets to its placeholder. */
  protected readonly extendBy = signal<number | null>(null);

  protected extend(hours: number | null) {
    const note = this.note();
    if (note && hours) {
      this.actions.update(note, { expiresAt: expiresIn(hours) });
    }
    // the select is an action: reset it, so the same option can be picked again
    this.extendBy.set(hours);
    setTimeout(() => this.extendBy.set(null));
  }
}
