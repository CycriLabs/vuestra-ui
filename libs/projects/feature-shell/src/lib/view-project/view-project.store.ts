import { Injectable } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpError } from '@eam-js/common/http';
import { ToastService } from '@eam-js/components/toast';
import { CoreFacade } from '@eam-js/core';
import { IssueDto } from '@eam-js/issues/api';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { defined, indicate, isNumber } from '@eam-js/utilities/rxjs';
import { ComponentStore, tapResponse } from '@ngrx/component-store';
import { concatLatestFrom } from '@ngrx/effects';
import { Observable } from 'rxjs';
import { exhaustMap, switchMap } from 'rxjs/operators';

interface State {
  project: ProjectDto | null;
  loaded: boolean;
  loading: boolean;
  deleting: boolean;
  error: string;
}

const initialState: State = {
  project: null,
  loaded: false,
  loading: false,
  deleting: false,
  error: '',
};

@Injectable()
export class ViewProjectStore extends ComponentStore<State> {
  id$ = this.coreFacade.selectRouteParam('id').pipe(isNumber());
  project$ = super.select(state => state.project);
  loading$ = super.select(state => state.loading);

  readonly read$ = super.effect(() =>
    this.id$.pipe(
      switchMap(id =>
        this.projectsApiService
          .readOne(id, {
            join: { field: 'creator' },
          })
          .pipe(
            indicate(loading => super.patchState({ loading })),
            tapResponse(
              project => super.patchState({ project, error: '' }),
              (error: HttpError) => super.patchState({ error: error.message })
            )
          )
      )
    )
  );

  readonly delete$ = super.effect((trigger$: Observable<void>) =>
    trigger$.pipe(
      concatLatestFrom(() => this.id$),
      exhaustMap(([, id]) =>
        this.projectsApiService.delete(id).pipe(
          indicate(deleting => super.patchState({ deleting })),
          tapResponse(
            () => this.projectDeleted(),
            (error: HttpError) =>
              this.toastService.error({
                title: 'Delete Project',
                message: `The project could not be deleted. ${error.message}`,
              })
          )
        )
      )
    )
  );

  constructor(
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly dialogSvc: MatDialog,
    private readonly coreFacade: CoreFacade,
    private readonly toastService: ToastService,
    private readonly projectsApiService: ProjectsApiService
  ) {
    super(initialState);
  }

  private projectDeleted() {
    this.toastService.success({
      title: 'Delete Project',
      message: 'The project was deleted successfully.',
    });
    this.goToOverview();
  }

  private goToOverview() {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  async createIssue(project: ProjectDto) {
    const module = await import('@eam-js/issues/shared');
    this.dialogSvc
      .open(module.CreateIssueDialogModule.getComponent(), {
        data: { project },
      })
      .afterClosed()
      .pipe(defined())
      .subscribe({
        next: (result: IssueDto) =>
          this.toastService.success({
            title: 'Issue Created',
            message: `The issue '${result.title}' was created successfully.`,
          }),
      });
  }
}
