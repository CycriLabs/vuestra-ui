import { Component, computed, inject } from '@angular/core';
import { Divider } from '@vuestra/components/divider';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Switch } from '@vuestra/components/switch';
import { TableImports } from '@vuestra/components/table';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  NotificationChannelMapping,
  NotificationPreferenceDto,
  NotificationType,
  NotificationTypeMapping,
} from '@vuestra/users/api';
import {
  NOTIFICATION_PREFERENCES_KEYS,
  NotificationPreferencesApiService,
} from '@vuestra/users/data-access';
import { lastValueFrom } from 'rxjs';

const TYPE_COLUMN = 'type';

/** The preferences of one notification type, one per channel. */
interface PreferenceRow {
  type: NotificationType;
  /** Translation key of the type, unset for types the client does not know yet. */
  typeKey?: string;
  enabled: Record<string, boolean>;
}

interface ChannelColumn {
  id: string;
  /** Translation key of the channel, unset for channels the client does not know yet. */
  key?: string;
}

/**
 * The notification types the current person receives, with a switch per
 * channel. Each switch saves right away.
 */
@Component({
  selector: 'notifications-settings',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Divider,
    SkeletonComponent,
    Switch,
    TableImports,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'settings.secNotifications'">
      <h2 class="text-3xl">{{ t('notifications') }}</h2>

      <vx-divider />

      <div class="flex flex-col gap-4 p-3">
        <p class="text-muted-foreground text-sm">{{ t('description') }}</p>

        <vx-api-error-box
          data-test="update-error"
          [apiError]="updateMutation.error()"
        />

        @if (preferencesQuery.isPending()) {
          <vx-skeleton height="240px" />
        } @else if (preferencesQuery.isError()) {
          <vx-api-error-box [query]="preferencesQuery" />
        } @else {
          <table cdk-table [dataSource]="rows()">
            <ng-container [cdkColumnDef]="typeColumn">
              <th *cdkHeaderCellDef cdk-header-cell>{{ t('type') }}</th>
              <td *cdkCellDef="let row" cdk-cell data-test="type">
                @if (row.typeKey) {
                  {{ t('types.' + row.typeKey) }}
                } @else {
                  {{ row.type }}
                }
              </td>
            </ng-container>

            @for (channel of channels(); track channel.id) {
              <ng-container [cdkColumnDef]="channel.id">
                <th *cdkHeaderCellDef align="center" cdk-header-cell>
                  @if (channel.key) {
                    {{ t('channels.' + channel.key) }}
                  } @else {
                    {{ channel.id }}
                  }
                </th>
                <td *cdkCellDef="let row" cdk-cell class="text-center">
                  <vx-switch
                    [ariaLabel]="
                      t('toggle', {
                        type: row.typeKey
                          ? t('types.' + row.typeKey)
                          : row.type,
                        channel: channel.key
                          ? t('channels.' + channel.key)
                          : channel.id,
                      })
                    "
                    [attr.data-test]="'toggle-' + row.type + '-' + channel.id"
                    [checked]="row.enabled[channel.id] ?? false"
                    (checkedChange)="onToggle(row.type, channel.id, $event)"
                  />
                </td>
              </ng-container>
            }

            <tr *cdkHeaderRowDef="columns()" cdk-header-row></tr>
            <tr *cdkRowDef="let row; columns: columns()" cdk-row></tr>
          </table>
        }
      </div>
    </ng-container>
  `,
})
export class NotificationsSettings {
  private readonly client = inject(NotificationPreferencesApiService);
  private readonly queryClient = inject(QueryClient);

  protected readonly typeColumn = TYPE_COLUMN;

  readonly preferencesQuery = injectQuery(() => ({
    queryKey: NOTIFICATION_PREFERENCES_KEYS.mine(),
    queryFn: () => lastValueFrom(this.client.mine()),
  }));

  /** The channels in the order the backend lists them. */
  protected readonly channels = computed<ChannelColumn[]>(() =>
    [
      ...new Set(
        (this.preferencesQuery.data() ?? []).map(
          preference => preference.channel
        )
      ),
    ].map(id => ({ id, key: NotificationChannelMapping[id] }))
  );

  protected readonly columns = computed(() => [
    TYPE_COLUMN,
    ...this.channels().map(channel => channel.id),
  ]);

  /** One row per type in the order the backend lists them. */
  protected readonly rows = computed<PreferenceRow[]>(() => {
    const rows = new Map<NotificationType, PreferenceRow>();
    for (const preference of this.preferencesQuery.data() ?? []) {
      let row = rows.get(preference.type);
      if (!row) {
        row = {
          type: preference.type,
          typeKey: NotificationTypeMapping[preference.type],
          enabled: {},
        };
        rows.set(preference.type, row);
      }
      row.enabled[preference.channel] = preference.enabled;
    }
    return [...rows.values()];
  });

  /**
   * Saves a single preference. The switch flips right away and flips back if
   * the backend rejects the update.
   */
  readonly updateMutation = injectMutation(() => ({
    mutationFn: (preference: NotificationPreferenceDto) =>
      lastValueFrom(this.client.updateMine([preference]), {
        defaultValue: undefined,
      }),
    onMutate: async (preference: NotificationPreferenceDto) => {
      await this.queryClient.cancelQueries({
        queryKey: NOTIFICATION_PREFERENCES_KEYS.mine(),
      });
      this.setEnabled(preference, preference.enabled);
    },
    onError: (_error: ApiError, preference: NotificationPreferenceDto) =>
      this.setEnabled(preference, !preference.enabled),
    onSettled: () =>
      this.queryClient.invalidateQueries({
        queryKey: NOTIFICATION_PREFERENCES_KEYS.all(),
      }),
  }));

  protected onToggle(
    type: NotificationType,
    channel: string,
    enabled: boolean
  ) {
    this.updateMutation.mutate({ type, channel, enabled });
  }

  /**
   * Sets one preference in the cached list. Only that preference is touched,
   * so concurrent updates of other preferences are kept.
   */
  private setEnabled(preference: NotificationPreferenceDto, enabled: boolean) {
    this.queryClient.setQueryData<NotificationPreferenceDto[]>(
      NOTIFICATION_PREFERENCES_KEYS.mine(),
      preferences =>
        preferences?.map(stored =>
          stored.type === preference.type &&
          stored.channel === preference.channel
            ? { ...stored, enabled }
            : stored
        )
    );
  }
}
