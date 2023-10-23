import { Injectable } from '@angular/core';
import { HttpError } from '@eam-js/common/http';
import { ToastService } from '@eam-js/components/toast';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { ComponentStore, tapResponse } from '@ngrx/component-store';
import { Observable, exhaustMap, switchMap } from 'rxjs';

interface State {
  loaded: boolean;
  loading: boolean;
  error: string;
  entities: ProjectDto[];
}

const initialState: State = {
  loaded: false,
  loading: false,
  error: '',
  entities: [],
};

@Injectable()
export class ProjectOverviewStore extends ComponentStore<State> {
  view$ = super.select(state => ({
    data: state.entities,
    loading: state.loading,
    loaded: state.loaded,
    error: state.error,
  }));

  readonly search$ = super.effect((searchValue$: Observable<string>) =>
    searchValue$.pipe(
      switchMap(value =>
        this.projectsApiService
          .read({
            ...(value
              ? {
                  filter: [
                    {
                      field: 'name',
                      operator: '$cont',
                      value,
                    },
                  ],
                }
              : {}),
          })
          .pipe(
            indicate(loading => super.patchState({ loading })),
            tapResponse(
              entities =>
                super.patchState({
                  entities: entities.data,
                  loaded: true,
                  error: '',
                }),
              (err: HttpError) => super.patchState({ error: err.message })
            )
          )
      )
    )
  );

  readonly delete$ = super.effect((project$: Observable<ProjectDto>) =>
    project$.pipe(
      exhaustMap(project =>
        this.projectsApiService.delete(project.slug).pipe(
          tapResponse(
            () => this.search$(''),
            (err: HttpError) =>
              this.toastService.error({
                title: 'Project not deleted',
                message: err.message,
              })
          )
        )
      )
    )
  );

  constructor(
    private readonly projectsApiService: ProjectsApiService,
    private readonly toastService: ToastService
  ) {
    super(initialState);
  }
}
