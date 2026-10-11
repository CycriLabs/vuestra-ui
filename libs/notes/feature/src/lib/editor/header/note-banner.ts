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
            <vx-icon size="s">{{
              note.status === 'DELETED' ? 'delete' : 'archive'
            }}</vx-icon>
            <span class="grow">{{
              t(
                note.status === 'DELETED' ? 'banner.trashed' : 'banner.archived'
              )
            }}</span>
            <button
              size="sm"
              variant="outline"
              vxButton
              (click)="actions.restore(note)"
            >
              {{ t('banner.restore') }}
            </button>
          </div>
        } @else if (expires(); as expires) {
          <div
            class="bg-warning-subtle flex flex-wrap items-center gap-3 px-4 py-2 text-sm"
          >
            <vx-icon size="s">timer</vx-icon>
            <span class="grow">{{
              t('banner.expires', { time: expires })
            }}</span>
            <vx-select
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
              <ng-template let-option vxSelectLabel>
                {{ t(option.key) }}
              </ng-template>
              <ng-template let-option vxSelectOption>
                {{ t(option.key) }}
              </ng-template>
            </vx-select>
            <button size="sm" vxButton (click)="actions.keep(note)">
              <vx-icon size="s">timer_off</vx-icon>
              {{ t('banner.keep') }}
            </button>
          </div>
        }
        @if (note.businessModule) {
          <div class="bg-info-subtle flex items-center gap-3 px-4 py-2 text-sm">
            <vx-icon size="s">link</vx-icon>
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
