import { Injectable } from '@angular/core';
import { HttpError } from '@eam-js/common/http';
import { CoreFacade } from '@eam-js/core';
import { IssueDto } from '@eam-js/issues/api';
import { IssuesApiService } from '@eam-js/issues/data-access';
import { indicate, isNumber } from '@eam-js/utilities/rxjs';
import { ComponentStore, tapResponse } from '@ngrx/component-store';
import { switchMap } from 'rxjs';

interface State {
  issue: IssueDto | null;
  loading: boolean;
  loaded: boolean;
  error: string;
}

const initialState: State = {
  issue: null,
  loading: false,
  loaded: false,
  error: '',
};

@Injectable()
export class ViewIssueStore extends ComponentStore<State> {
  issueId$ = this.coreFacade.selectRouteParam('id').pipe(isNumber());
  issue$ = super.select(state => state.issue);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    this.issueId$.pipe(
      switchMap(id =>
        this.issuesApiService.readOne(id).pipe(
          indicate(loading => super.patchState({ loading })),
          tapResponse(
            issue => super.patchState({ issue }),
            (error: HttpError) => super.patchState({ error: error.message })
          )
        )
      )
    )
  );

  constructor(
    private readonly coreFacade: CoreFacade,
    private readonly issuesApiService: IssuesApiService
  ) {
    super(initialState);
  }
}
