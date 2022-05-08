import { Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpError } from '@eam-js/common/http';
import { ToastService } from '@eam-js/components/toast';
import { CoreFacade } from '@eam-js/core';
import { IssueDto } from '@eam-js/issues/api';
import { IssuesApiService } from '@eam-js/issues/data-access';
import { indicate, isNumber } from '@eam-js/utilities/rxjs';
import { ComponentStore, tapResponse } from '@ngrx/component-store';
import { concatLatestFrom } from '@ngrx/effects';
import { Observable } from 'rxjs';
import { exhaustMap, switchMap } from 'rxjs/operators';

interface State {
  issue: IssueDto | null;
  loaded: boolean;
  loading: boolean;
  deleting: boolean;
  error: string;
}

const initialState: State = {
  issue: null,
  loaded: false,
  loading: false,
  deleting: false,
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
        this.issuesApiService
          .readOne(id, {
            join: [
              { field: 'creator' },
              { field: 'project' },
              { field: 'assignee' },
            ],
          })
          .pipe(
            indicate(loading => super.patchState({ loading })),
            tapResponse(
              issue => super.patchState({ issue, error: '' }),
              (error: HttpError) => super.patchState({ error: error.message })
            )
          )
      )
    )
  );

  readonly delete$ = super.effect((trigger$: Observable<void>) =>
    trigger$.pipe(
      concatLatestFrom(() => this.issueId$),
      exhaustMap(([, id]) =>
        this.issuesApiService.delete(id).pipe(
          indicate(deleting => super.patchState({ deleting })),
          tapResponse(
            () => this.issueDeleted(),
            (error: HttpError) =>
              this.toastService.error({
                title: 'Remove Issue',
                message: `The issue could not be deleted: ${error.message}`,
              })
          )
        )
      )
    )
  );

  constructor(
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly coreFacade: CoreFacade,
    private readonly toastService: ToastService,
    private readonly issuesApiService: IssuesApiService
  ) {
    super(initialState);
  }

  private issueDeleted() {
    this.toastService.success({
      title: 'Delete Issue',
      message: 'The issue was deleted successfully.',
    });
    this.goToOverview();
  }

  private goToOverview() {
    this.router.navigate(['..'], { relativeTo: this.route });
  }
}
