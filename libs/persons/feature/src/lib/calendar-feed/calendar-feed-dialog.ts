import { Component, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { DialogImports, DialogRef } from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { TranslocoLocaleService } from '@vuestra/core/l10n';
import { CalendarFeedDto } from '@vuestra/persons/api';
import {
  CALENDAR_FEED_KEYS,
  CalendarFeedApiService,
} from '@vuestra/persons/data-access';
import { truthy } from '@vuestra/utilities/rxjs';
import { parseISO } from 'date-fns';
import { lastValueFrom } from 'rxjs';

const I18N = 'persons.calendarFeed';

/**
 * The personal calendar subscription of the current person: create it, copy
 * its URL right after creating or regenerating it (it is not shown again),
 * regenerate it to replace the URL or revoke it, both once confirmed.
 */
@Component({
  selector: 'calendar-feed-dialog',
  imports: [
    ApiErrorBox,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    SkeletonComponent,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'persons.calendarFeed'">
      <div icon="calendar_month" vx-dialog-title>{{ t('title') }}</div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4 text-sm">
          <p class="text-muted-foreground">{{ t('intro') }}</p>

          @if (url(); as url) {
            <section class="flex flex-col gap-3" data-test="feed-url">
              <vx-form-field>
                <label for="calendar-feed-url" vxLabel>{{ t('url') }}</label>
                <div class="flex gap-2">
                  <input
                    id="calendar-feed-url"
                    readonly
                    type="text"
                    vxInput
                    [value]="url"
                  />
                  <button
                    type="button"
                    variant="outline"
                    vx-button
                    [attr.aria-label]="t('copy')"
                    (click)="copy(url)"
                  >
                    <vx-icon>content_copy</vx-icon>
                  </button>
                </div>
                <vx-hint>{{ t('urlOnce') }}</vx-hint>
              </vx-form-field>
              <ul class="flex list-disc flex-col gap-1 pl-5">
                <li>{{ t('howTo.outlook') }}</li>
                <li>{{ t('howTo.google') }}</li>
                <li>{{ t('howTo.apple') }}</li>
              </ul>
            </section>
          } @else if (feedQuery.isPending()) {
            <vx-skeleton height="40px" />
          } @else if (feedQuery.isError()) {
            <vx-api-error-box [query]="feedQuery" />
          } @else if (feedQuery.data()?.active) {
            <p data-test="feed-active">
              {{ t('activeSince', { date: since(feedQuery.data()) }) }}
            </p>
          } @else {
            <p data-test="feed-inactive">{{ t('inactive') }}</p>
          }
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        @if (feedQuery.data()?.active || url()) {
          <button
            type="button"
            variant="outline"
            vx-button
            [disabled]="busy()"
            [loading]="revokeMutation.isPending()"
            (click)="onRevoke()"
          >
            <vx-icon>link_off</vx-icon> {{ t('revoke') }}
          </button>
          <button
            type="button"
            variant="outline"
            vx-button
            [disabled]="busy()"
            [loading]="regenerateMutation.isPending()"
            (click)="onRegenerate()"
          >
            <vx-icon>autorenew</vx-icon> {{ t('regenerate') }}
          </button>
        } @else if (feedQuery.isSuccess()) {
          <button
            type="button"
            vx-button
            [disabled]="busy()"
            [loading]="regenerateMutation.isPending()"
            (click)="regenerateMutation.mutate()"
          >
            <vx-icon>add_link</vx-icon> {{ t('create') }}
          </button>
        }
        <button type="button" vx-button (click)="dialogRef.close()">
          {{ t('close') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class CalendarFeedDialog {
  protected readonly dialogRef = inject<DialogRef<void>>(DialogRef);
  private readonly feedService = inject(CalendarFeedApiService);
  private readonly queryClient = inject(QueryClient);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly toastService = inject(ToastService);
  private readonly localeService = inject(TranslocoLocaleService);

  /** The subscription URL, only known right after creating or regenerating it. */
  protected readonly url = signal<string | null>(null);

  protected readonly feedQuery = injectQuery(() => ({
    queryKey: CALENDAR_FEED_KEYS.mine(),
    queryFn: () => lastValueFrom(this.feedService.read()),
  }));

  readonly regenerateMutation = injectMutation(() => ({
    mutationFn: () => lastValueFrom(this.feedService.regenerate()),
    onSuccess: (feed: CalendarFeedDto) => {
      this.url.set(feed.token ? this.feedService.feedUrl(feed.token) : null);
      // without the token: it is only shown in this dialog
      this.queryClient.setQueryData(CALENDAR_FEED_KEYS.mine(), {
        active: true,
        created: feed.created,
      });
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.regenerate`,
        message: error.message,
      }),
  }));

  readonly revokeMutation = injectMutation(() => ({
    mutationFn: () =>
      lastValueFrom(this.feedService.revoke(), { defaultValue: undefined }),
    onSuccess: () => {
      this.url.set(null);
      this.queryClient.setQueryData(CALENDAR_FEED_KEYS.mine(), {
        active: false,
      });
      this.toastService.success({ message: `${I18N}.revoked` });
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.revoke`,
        message: error.message,
      }),
  }));

  protected busy(): boolean {
    return (
      this.regenerateMutation.isPending() || this.revokeMutation.isPending()
    );
  }

  /** E.g. "Nov 8, 2026, 10:15 AM". */
  protected since(feed: CalendarFeedDto | undefined): string {
    return feed?.created
      ? this.localeService.localizeDate(parseISO(feed.created), undefined, {
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : '–';
  }

  protected copy(url: string) {
    navigator.clipboard
      ?.writeText(url)
      .then(() => this.toastService.success({ message: `${I18N}.copied` }));
  }

  /** Replacing the URL stops calendars subscribed to the old one. */
  protected onRegenerate() {
    this.confirmationService
      .open({
        title: `${I18N}.regenerateConfirmation.title`,
        message: `${I18N}.regenerateConfirmation.message`,
      })
      .pipe(truthy())
      .subscribe(() => this.regenerateMutation.mutate());
  }

  protected onRevoke() {
    this.confirmationService
      .open({
        title: `${I18N}.revokeConfirmation.title`,
        message: `${I18N}.revokeConfirmation.message`,
      })
      .pipe(truthy())
      .subscribe(() => this.revokeMutation.mutate());
  }
}
