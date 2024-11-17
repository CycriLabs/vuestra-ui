import { inject, Injectable } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastService } from '@eam-js/components/toast';
import { CoreFacade } from '@eam-js/core';
import { HttpError } from '@eam-js/core/http';
import { IssueDto } from '@eam-js/projects/api';
import { ProjectIssuesApiService } from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { ComponentStore } from '@ngrx/component-store';
import { concatLatestFrom, tapResponse } from '@ngrx/operators';
import { combineLatest, exhaustMap, Observable, switchMap } from 'rxjs';
import { PATH_PARAM_BUSINESS_ID, PATH_PARAM_PROJECT_SLUG } from '../routes';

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
  #coreFacade = inject(CoreFacade);
  #router = inject(Router);
  #route = inject(ActivatedRoute);
  #toastService = inject(ToastService);
  #projectIssuesApiService = inject(ProjectIssuesApiService);

  projectSlug$ = this.#coreFacade.selectRouteParam(PATH_PARAM_PROJECT_SLUG);
  businessId$ = this.#coreFacade.selectRouteParam(PATH_PARAM_BUSINESS_ID);
  issue$ = super.select(state => state.issue);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    combineLatest([this.projectSlug$, this.businessId$]).pipe(
      switchMap(([projectSlug, businessId]) =>
        this.#projectIssuesApiService
          .readOne(projectSlug, businessId, {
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
      concatLatestFrom(() => [this.projectSlug$, this.businessId$]),
      exhaustMap(([, projectSlug, businessId]) =>
        this.#projectIssuesApiService.delete(projectSlug, businessId).pipe(
          indicate(deleting => super.patchState({ deleting })),
          tapResponse(
            () => this.issueDeleted(),
            (error: HttpError) =>
              this.#toastService.error({
                title: 'Remove Issue',
                message: `The issue could not be deleted: ${error.message}`,
              })
          )
        )
      )
    )
  );

  constructor() {
    super(initialState);
  }

  private issueDeleted() {
    this.#toastService.success({
      title: 'Delete Issue',
      message: 'The issue was deleted successfully.',
    });
    this.goToOverview();
  }

  private goToOverview() {
    this.#router.navigate(['..'], { relativeTo: this.#route });
  }
}
