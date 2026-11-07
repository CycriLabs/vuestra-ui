import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { TranslocoDirective } from '@vuestra/core/i18n';

/** Cancel only the booking, or every upcoming date of its series. */
export type CancelScope = 'occurrence' | 'series';

export interface CancelScopeDialogData {
  desk: string;
  date: string;
  /** The person the booking is for, if not the current person. */
  person?: string | null;
}

/**
 * Asks whether to cancel a booking that belongs to a series on its own or
 * together with all upcoming dates of the series.
 */
@Component({
  selector: 'desk-booking-cancel-scope-dialog',
  imports: [Button, DialogImports, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.deskBookingChanges'">
      <div icon="event_repeat" vx-dialog-title>
        {{ t('cancelScope.title') }}
      </div>
      <div vx-dialog-content>
        <p class="text-sm">
          {{
            data.person
              ? t('cancelScope.messageFor', data)
              : t('cancelScope.message', data)
          }}
        </p>
      </div>
      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close()"
        >
          {{ t('cancelScope.back') }}
        </button>
        <button
          type="button"
          variant="outline"
          vx-button
          (click)="dialogRef.close('occurrence')"
        >
          {{ t('cancelScope.occurrence') }}
        </button>
        <button
          type="button"
          variant="destructive"
          vx-button
          (click)="dialogRef.close('series')"
        >
          {{ t('cancelScope.series') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class CancelScopeDialog {
  protected readonly data = inject<CancelScopeDialogData>(DIALOG_DATA);
  protected readonly dialogRef =
    inject<DialogRef<CancelScope | undefined>>(DialogRef);
}
