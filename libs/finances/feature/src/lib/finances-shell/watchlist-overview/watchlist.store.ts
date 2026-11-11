import { computed, effect, inject, untracked } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import {
  AddWatchlistEntryDto,
  CreateWatchlistGroupDto,
  ReorderWatchlistGroupsDto,
  SecurityPriceSyncDto,
  UpdateWatchlistEntryGroupsDto,
  UpdateWatchlistEntryNotesDto,
  UpdateWatchlistGroupDto,
  WatchlistDto,
  WatchlistEntryDto,
  WatchlistGroupDto,
} from '@vuestra/finances/api';
import {
  INVESTMENTS_KEYS,
  SECURITIES_KEYS,
  SecuritiesApiService,
  WATCHLIST_KEYS,
  WatchlistApiService,
} from '@vuestra/finances/data-access';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { lastValueFrom } from 'rxjs';

const I18N = 'finances.sec-watchlist';

/** Interval to read the status of a running price synchronization. */
export const PRICE_SYNC_RUNNING_INTERVAL = 2_000;

/** Filter value of the securities that belong to no group. */
export const UNGROUPED = 'ungrouped';

/** HTTP status of a group name that another group has already. */
export const DUPLICATE_GROUP_NAME = 409;

/** A group id, {@link UNGROUPED}, or `null` for all securities. */
export type GroupSelection = string | null;

export class WatchlistStore {
  private readonly toastService = inject(ToastService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(WatchlistApiService);
  private readonly securitiesService = inject(SecuritiesApiService);

  readonly watchlist = injectQuery(() => ({
    queryKey: WATCHLIST_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly entries = computed(() => this.watchlist.data()?.data ?? []);
  /** All groups in their order. */
  readonly groups = computed(() => this.watchlist.data()?.groups ?? []);
  readonly groupsById = computed(
    () =>
      new Map<string, WatchlistGroupDto>(
        this.groups().map(group => [group.id, group])
      )
  );
  readonly ungroupedCount = computed(
    () => this.entries().filter(entry => entry.groupIds.length === 0).length
  );

  /** The group in the URL, e.g. `?group=<id>` or `?group=ungrouped`. */
  private readonly groupParam = linkedQueryParam<string | null>('group');

  /**
   * The selected group, {@link UNGROUPED} or `null` for all securities. A
   * group that doesn't exist (anymore) selects all securities.
   */
  readonly selectedGroup = computed<GroupSelection>(() => {
    const group = this.groupParam();
    if (!group || group === UNGROUPED || !this.watchlist.isSuccess()) {
      return group || null;
    }
    return this.groupsById().has(group) ? group : null;
  });

  /** The entries of the selected group. */
  readonly filteredEntries = computed(() => {
    const group = this.selectedGroup();
    const entries = this.entries();
    if (group === null) {
      return entries;
    }
    if (group === UNGROUPED) {
      return entries.filter(entry => entry.groupIds.length === 0);
    }
    return entries.filter(entry => entry.groupIds.includes(group));
  });
  readonly lastSuccessfulSyncAt = computed(
    () => this.watchlist.data()?.lastSuccessfulSyncAt ?? null
  );

  /**
   * The running or last price synchronization; `null` before the first one.
   * Read once and read again only while a run is running and its status
   * could be read.
   */
  readonly sync = injectQuery(() => ({
    queryKey: SECURITIES_KEYS.priceSync(),
    queryFn: () => lastValueFrom(this.securitiesService.priceSyncStatus()),
    refetchInterval: (query: {
      state: { data?: SecurityPriceSyncDto | null; status: string };
    }) =>
      query.state.status !== 'error' && query.state.data?.status === 'RUNNING'
        ? PRICE_SYNC_RUNNING_INTERVAL
        : false,
  }));

  readonly syncRunning = computed(
    () => !this.sync.isError() && this.sync.data()?.status === 'RUNNING'
  );

  readonly addMutation = injectMutation(() => ({
    mutationFn: (entry: AddWatchlistEntryDto) =>
      lastValueFrom(this.service.add(createPayload(entry)), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.added` });
      this.reload();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.add`,
        message: error.message,
      }),
  }));

  readonly removeMutation = injectMutation(() => ({
    mutationFn: (entry: WatchlistEntryDto) =>
      lastValueFrom(this.service.remove(entry.securityId), {
        defaultValue: undefined,
      }),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.removed` });
      this.reload();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.remove`,
        message: error.message,
      }),
  }));

  /** Starts a price synchronization of the watchlist; the shown data is kept. */
  readonly syncMutation = injectMutation(() => ({
    mutationFn: () => lastValueFrom(this.securitiesService.syncPrices()),
    onSuccess: (run: SecurityPriceSyncDto) => this.syncStarted(run),
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.errors.sync-start`,
        message: error.message,
      }),
  }));

  /** Replaces or clears the note of a watched security. */
  readonly updateNotesMutation = injectMutation(() => ({
    mutationFn: ({
      entry,
      notes,
    }: {
      entry: WatchlistEntryDto;
      notes: string | null;
    }) =>
      lastValueFrom(
        this.service.updateNotes(
          entry.securityId,
          createPayload<UpdateWatchlistEntryNotesDto>({ notes })
        )
      ),
    onSuccess: (
      _: WatchlistEntryDto,
      { notes }: { entry: WatchlistEntryDto; notes: string | null }
    ) => {
      this.toastService.success({
        message: `${I18N}.notes.${notes ? 'saved' : 'cleared'}`,
      });
      this.reload();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.notes.errors.save`,
        message: error.message,
      }),
  }));

  /** Replaces the groups of a watched security. */
  readonly updateEntryGroupsMutation = injectMutation(() => ({
    mutationFn: ({
      entry,
      groupIds,
    }: {
      entry: WatchlistEntryDto;
      groupIds: string[];
    }) =>
      lastValueFrom(
        this.service.updateEntryGroups(
          entry.securityId,
          createPayload<UpdateWatchlistEntryGroupsDto>({ groupIds })
        )
      ),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.groups.assigned` });
      this.reload();
    },
    onError: (error: ApiError) =>
      this.toastService.error({
        title: `${I18N}.groups.errors.assign`,
        message: error.message,
      }),
  }));

  /**
   * Creates a group after all others. A duplicate name is left to the caller,
   * other errors are shown as toast.
   */
  readonly createGroupMutation = injectMutation(() => ({
    mutationFn: (name: string) =>
      lastValueFrom(
        this.service.createGroup(
          createPayload<CreateWatchlistGroupDto>({ name })
        )
      ),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.groups.created` });
      this.reload();
    },
    onError: (error: ApiError) => this.groupError('create', error),
  }));

  /** Renames a group; a duplicate name is left to the caller. */
  readonly renameGroupMutation = injectMutation(() => ({
    mutationFn: ({ group, name }: { group: WatchlistGroupDto; name: string }) =>
      lastValueFrom(
        this.service.updateGroup(
          group.id,
          createPayload<UpdateWatchlistGroupDto>({ name })
        )
      ),
    onSuccess: () => {
      this.toastService.success({ message: `${I18N}.groups.renamed` });
      this.reload();
    },
    onError: (error: ApiError) => this.groupError('rename', error),
  }));

  /** Deletes a group; its securities stay on the watchlist. */
  readonly deleteGroupMutation = injectMutation(() => ({
    mutationFn: (group: WatchlistGroupDto) =>
      lastValueFrom(this.service.deleteGroup(group.id), {
        defaultValue: undefined,
      }),
    onSuccess: (_: void, group: WatchlistGroupDto) => {
      this.toastService.success({ message: `${I18N}.groups.deleted` });
      if (this.selectedGroup() === group.id) {
        this.selectGroup(null);
      }
      this.reload();
    },
    onError: (error: ApiError) => this.groupError('delete', error),
  }));

  /** Orders the groups as given; shown right away, reloaded on failure. */
  readonly reorderGroupsMutation = injectMutation(() => ({
    mutationFn: (groupIds: string[]) =>
      lastValueFrom(
        this.service.reorderGroups(
          createPayload<ReorderWatchlistGroupsDto>({ groupIds })
        )
      ),
    onMutate: async (groupIds: string[]) => {
      // a pending read would show the old order again
      await this.queryClient.cancelQueries({ queryKey: WATCHLIST_KEYS.all() });
      this.showGroupOrder(groupIds);
    },
    onError: (error: ApiError) => {
      this.groupError('reorder', error);
      this.reload();
    },
  }));

  /** Start of the run that was started here or seen running. */
  private followed: number | null = null;

  constructor() {
    // reload the entries once the followed run finished
    effect(() => {
      const error = this.sync.error();
      if (error) {
        untracked(() =>
          this.toastService.error({
            title: `${I18N}.errors.sync-status`,
            message: error.message,
          })
        );
        return;
      }
      if (!this.sync.isSuccess()) {
        return;
      }
      const run = this.sync.data();
      untracked(() => {
        if (run?.status === 'RUNNING') {
          this.follow(run);
        } else if (run && Date.parse(run.startedAt) === this.followed) {
          this.followed = null;
          this.syncFinished(run);
        }
      });
    });
  }

  reload() {
    this.queryClient.invalidateQueries({ queryKey: WATCHLIST_KEYS.all() });
  }

  /** Shows the securities of the group; `null` shows all. */
  selectGroup(group: GroupSelection) {
    this.groupParam.set(group);
  }

  private groupError(
    action: 'create' | 'rename' | 'delete' | 'reorder',
    error: ApiError
  ) {
    if (
      (action === 'create' || action === 'rename') &&
      error.status === DUPLICATE_GROUP_NAME
    ) {
      // shown by the form of the name; the other group may be new
      this.reload();
      return;
    }
    this.toastService.error({
      title: `${I18N}.groups.errors.${action}`,
      message: error.message,
    });
  }

  private showGroupOrder(groupIds: string[]) {
    this.queryClient.setQueryData<WatchlistDto>(
      WATCHLIST_KEYS.all(),
      watchlist =>
        watchlist && {
          ...watchlist,
          groups: groupIds
            .map(id => watchlist.groups.find(group => group.id === id))
            .filter((group): group is WatchlistGroupDto => !!group)
            .map((group, position) => ({ ...group, position })),
        }
    );
  }

  /** Shows a just started run and reads its status again. */
  private syncStarted(run: SecurityPriceSyncDto) {
    this.follow(run);
    this.queryClient.setQueryData(SECURITIES_KEYS.priceSync(), run);
    // the run may be over already
    this.queryClient.invalidateQueries({
      queryKey: SECURITIES_KEYS.priceSync(),
    });
  }

  private follow(run: SecurityPriceSyncDto) {
    this.followed = Date.parse(run.startedAt);
  }

  private syncFinished(run: SecurityPriceSyncDto) {
    // even a failed run may have saved prices before its failure
    this.reload();
    this.queryClient.invalidateQueries({ queryKey: SECURITIES_KEYS.all() });
    this.queryClient.invalidateQueries({ queryKey: INVESTMENTS_KEYS.all() });
    const toast = {
      title: `${I18N}.sync-statuses.${run.status}`,
      message: `${I18N}.sync-result`,
      params: { synchronized: run.succeeded, failed: run.failed },
    };
    if (run.status === 'SUCCEEDED') {
      this.toastService.success(toast);
    } else if (run.failures.length > 0) {
      this.toastService.error({
        ...toast,
        message: `${I18N}.sync-failures`,
        params: {
          ...toast.params,
          failures: run.failures
            .map(failure => `${failure.ticker}: ${failure.message}`)
            .join('; '),
        },
      });
    } else {
      this.toastService.error(toast);
    }
  }
}
