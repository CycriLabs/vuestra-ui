import { Component, input } from '@angular/core';
import { NotificationBox } from '@vuestra/components/notification';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
import { WatchlistEntryDto } from '@vuestra/finances/api';
import { SecurityKeyFigures } from '@vuestra/finances/ui';

/**
 * The details of a watched security: its key figures next to its note with
 * the time it was last changed, and the error of its last synchronization.
 */
@Component({
  selector: 'watchlist-entry-details',
  imports: [
    NotificationBox,
    SecurityKeyFigures,
    TranslocoDatePipe,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-watchlist'">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-start">
        <div class="min-w-0 grow">
          @if (entry().keyFigures; as keyFigures) {
            <security-key-figures [fundamentals]="keyFigures" />
          } @else {
            <span class="text-muted-foreground text-xs">
              {{ t('no-key-figures') }}
            </span>
          }
        </div>
        <section
          class="flex flex-col gap-1 lg:w-80 lg:shrink-0"
          data-test="note"
          [attr.aria-label]="t('notes.title')"
        >
          <span class="text-sm font-medium">{{ t('notes.title') }}</span>
          @if (entry().notes; as notes) {
            <p class="text-sm wrap-break-word whitespace-pre-line">
              {{ notes }}
            </p>
            @if (entry().notesUpdatedAt; as changed) {
              <span class="text-muted-foreground text-xs">
                {{
                  t('notes.changed', {
                    time:
                      changed
                      | translocoDate
                        : { dateStyle: 'medium', timeStyle: 'short' },
                  })
                }}
              </span>
            }
          } @else {
            <span class="text-muted-foreground text-xs">
              {{ t('notes.none') }}
            </span>
          }
        </section>
      </div>
      @if (entry().lastSyncError; as error) {
        <vx-notification-box type="error">
          {{ t('last-sync-error', { error }) }}
        </vx-notification-box>
      }
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-3 py-2' },
})
export class WatchlistEntryDetails {
  readonly entry = input.required<WatchlistEntryDto>();
}
