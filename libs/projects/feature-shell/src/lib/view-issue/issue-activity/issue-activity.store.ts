import { Injectable } from '@angular/core';
import { ToastService } from '@eam-js/components/toast';
import { CoreFacade } from '@eam-js/core';
import { CollectionDto, HttpError } from '@eam-js/core/http';
import { IssueRevisionDto } from '@eam-js/projects/api';
import { ProjectIssueRevisionsApiService } from '@eam-js/projects/data-access';
import { defined } from '@eam-js/utilities/rxjs';
import { ComponentStore } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { switchMap } from 'rxjs';
import { ViewIssueStore } from '../view-issue.store';

interface State {
  entity: CollectionDto<IssueRevisionDto> | null;
  loaded: boolean;
  loading: boolean;
  error: string;
}

const initialState: State = {
  entity: null,
  loaded: false,
  loading: false,
  error: '',
};

@Injectable()
export class IssueActivityStore extends ComponentStore<State> {
  view$ = super.select(state => ({
    data: state.entity,
    loading: state.loading,
    loaded: state.loaded,
    error: state.error,
  }));

  readonly read$ = super.effect(() =>
    this.viewStore.issue$.pipe(
      defined(),
      switchMap(issue =>
        this.api.read(issue.project.slug, issue.businessId).pipe(
          tapResponse(
            collection =>
              super.patchState({
                entity: collection,
                loaded: true,
                loading: false,
                error: '',
              }),
            (err: HttpError) =>
              super.patchState({ error: err.message, loading: false })
          )
        )
      )
    )
  );

  constructor(
    private readonly viewStore: ViewIssueStore,
    private readonly coreFacade: CoreFacade,
    private readonly toastService: ToastService,
    private readonly api: ProjectIssueRevisionsApiService
  ) {
    super(initialState);
  }
}
