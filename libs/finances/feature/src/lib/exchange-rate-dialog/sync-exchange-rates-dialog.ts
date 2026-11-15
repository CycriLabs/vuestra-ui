import { Component, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { ExchangeRateSyncDto } from '@vuestra/finances/api';
import { ExchangeRatesApiService } from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { syncScope, toServerErrors } from './exchange-rate-model';

const I18N = 'finances.sec-exchange-rates';

export interface SyncExchangeRatesDialogData {
  /** The running or last run, if any; describes what is synchronized. */
  sync?: ExchangeRateSyncDto | null;
}

/**
 * Confirms and starts a synchronization of the rates with the central
 * exchange-rate server. The backend runs it in the background over its
 * configured days; the dialog closes with the started run.
 */
@Component({
  selector: 'sync-exchange-rates-dialog',
  imports: [
    Button,
    DialogImports,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-exchange-rates'">
      <div icon="sync" vx-dialog-title>{{ t('sync-title') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error()) {
            <vx-notification-box type="error">
              {{ error() }}
            </vx-notification-box>
          }
          <p>{{ t('sync-description') }}</p>
          @if (scope; as scope) {
            <p class="text-muted-foreground text-xs">
              {{ t(scope.key, scope.params) }}
            </p>
          }
          <span class="text-muted-foreground text-xs">{{
            t('sync-hint')
          }}</span>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="starting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="button"
          vx-button
          [disabled]="starting()"
          [loading]="starting()"
          (click)="start()"
        >
          <vx-icon>sync</vx-icon>
          {{ t('sync-start') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class SyncExchangeRatesDialog {
  private readonly service = inject(ExchangeRatesApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef =
    inject<DialogRef<ExchangeRateSyncDto | null>>(DialogRef);
  private readonly data = inject<SyncExchangeRatesDialogData | null>(
    DIALOG_DATA,
    { optional: true }
  );

  protected readonly scope = this.data?.sync ? syncScope(this.data.sync) : null;

  readonly error = signal('');
  protected readonly starting = signal(false);

  protected async start() {
    if (this.starting()) {
      return;
    }
    this.starting.set(true);
    this.error.set('');
    try {
      const run = await lastValueFrom(this.service.synchronize());
      this.dialogRef.close(run);
    } catch (err: unknown) {
      this.error.set(this.message(err as ApiError));
    } finally {
      this.starting.set(false);
    }
  }

  /** Another run in progress (409) and a disabled synchronization (503) are known states. */
  private message(error: ApiError): string {
    switch (error.status) {
      case 409:
        return this.transloco.translate(`${I18N}.errors.sync-running`);
      case 503:
        return this.transloco.translate(`${I18N}.errors.sync-disabled`);
      default:
        return toServerErrors(
          error,
          this.transloco.translate(`${I18N}.errors.unreachable`)
        )
          .map(({ message }) => message)
          .join(' ');
    }
  }
}
