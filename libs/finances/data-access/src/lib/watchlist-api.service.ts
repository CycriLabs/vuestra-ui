import { inject, Service } from '@angular/core';
import { ProcessRequestDto, ProcessResponseDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  AddWatchlistEntryDto,
  CreateWatchlistGroupDto,
  ReorderWatchlistGroupsDto,
  UpdateWatchlistEntryGroupsDto,
  UpdateWatchlistEntryNotesDto,
  UpdateWatchlistGroupDto,
  WatchlistApi,
  WatchlistDto,
  WatchlistEntryDto,
  WatchlistGroupDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const WATCHLIST_KEYS = {
  all: () => ['watchlist'] as const,
};

@Service()
export class WatchlistApiService {
  private readonly rb = inject(RequestBuilder);

  read(): Observable<WatchlistDto> {
    return this.rb.get<WatchlistDto>(WatchlistApi.QUERY_WATCHLIST);
  }

  add(payload: ProcessRequestDto<AddWatchlistEntryDto>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<AddWatchlistEntryDto>>(
      WatchlistApi.COMMAND_WATCHLIST,
      { value: payload }
    );
  }

  remove(securityId: string): Observable<void> {
    return this.rb.delete<void>(WatchlistApi.COMMAND_WATCHLIST_ENTRY, {
      path: { securityId },
    });
  }

  /** Replaces the groups of the watched security. */
  updateEntryGroups(
    securityId: string,
    payload: ProcessRequestDto<UpdateWatchlistEntryGroupsDto>
  ): Observable<WatchlistEntryDto> {
    return this.rb
      .put<
        ProcessResponseDto<WatchlistEntryDto>,
        ProcessRequestDto<UpdateWatchlistEntryGroupsDto>
      >(WatchlistApi.COMMAND_WATCHLIST_ENTRY_GROUPS, { value: payload }, { path: { securityId } })
      .pipe(map(response => response.data));
  }

  /** Replaces the note of the watched security; `null` or blank clears it. */
  updateNotes(
    securityId: string,
    payload: ProcessRequestDto<UpdateWatchlistEntryNotesDto>
  ): Observable<WatchlistEntryDto> {
    return this.rb
      .put<
        ProcessResponseDto<WatchlistEntryDto>,
        ProcessRequestDto<UpdateWatchlistEntryNotesDto>
      >(WatchlistApi.COMMAND_WATCHLIST_ENTRY_NOTES, { value: payload }, { path: { securityId } })
      .pipe(map(response => response.data));
  }

  /** Creates a group after all existing ones; a duplicate name fails with 409. */
  createGroup(
    payload: ProcessRequestDto<CreateWatchlistGroupDto>
  ): Observable<WatchlistGroupDto> {
    return this.rb
      .post<
        ProcessResponseDto<WatchlistGroupDto>,
        ProcessRequestDto<CreateWatchlistGroupDto>
      >(WatchlistApi.COMMAND_WATCHLIST_GROUPS, { value: payload })
      .pipe(map(response => response.data));
  }

  /** Renames a group; a duplicate name fails with 409. */
  updateGroup(
    groupId: string,
    payload: ProcessRequestDto<UpdateWatchlistGroupDto>
  ): Observable<WatchlistGroupDto> {
    return this.rb
      .put<
        ProcessResponseDto<WatchlistGroupDto>,
        ProcessRequestDto<UpdateWatchlistGroupDto>
      >(WatchlistApi.COMMAND_WATCHLIST_GROUP, { value: payload }, { path: { groupId } })
      .pipe(map(response => response.data));
  }

  /** Deletes a group; its securities stay on the watchlist. */
  deleteGroup(groupId: string): Observable<void> {
    return this.rb.delete<void>(WatchlistApi.COMMAND_WATCHLIST_GROUP, {
      path: { groupId },
    });
  }

  /** Orders the groups as given; the ids must be exactly all groups. */
  reorderGroups(
    payload: ProcessRequestDto<ReorderWatchlistGroupsDto>
  ): Observable<WatchlistGroupDto[]> {
    return this.rb
      .put<
        ProcessResponseDto<WatchlistGroupDto[]>,
        ProcessRequestDto<ReorderWatchlistGroupsDto>
      >(WatchlistApi.COMMAND_WATCHLIST_GROUPS_ORDER, { value: payload })
      .pipe(map(response => response.data));
  }
}
