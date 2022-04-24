import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpError } from '@eam-js/common/http';
import { ProjectDto, ProjectType } from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

@Component({
  selector: 'create-project',
  templateUrl: './create-project.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex flex-column' },
})
export class CreateProjectComponent {
  loading$ = new BehaviorSubject<boolean>(false);
  error$ = new Subject<string>();
  filteredOptions$: Observable<ProjectType[]>;

  options = Object.values(ProjectType);

  createProjectForm = this.formBuilder.group({
    name: ['', Validators.required],
    type: ['', Validators.required],
    description: ['', Validators.required],
  });

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly projectsApiService: ProjectsApiService,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute
  ) {
    this.filteredOptions$ = this.createProjectForm
      .get('type')!
      .valueChanges.pipe(
        startWith(''),
        map(value => (typeof value === 'string' ? value : value?.name)),
        map(name => (name ? this._filter(name) : this.options.slice()))
      );
  }

  onReset() {
    this.createProjectForm.reset();
  }

  onCreate() {
    if (!this.createProjectForm.valid) {
      return;
    }

    this.projectsApiService
      .create(this.createProjectForm.value)
      .pipe(indicate(loading => this.loading$.next(loading)))
      .subscribe({
        next: project => this._goToProject(project),
        error: (err: HttpError) => this.error$.next(err.message),
      });
  }

  private _goToProject(project: ProjectDto) {
    this.router.navigate(['..', project.id], {
      relativeTo: this.activatedRoute,
    });
  }

  displayFn(type: ProjectType): string {
    return type || '';
  }

  private _filter(name: string): ProjectType[] {
    const filterValue = name.toLowerCase();

    return this.options.filter(
      option => option.toLowerCase().indexOf(filterValue) === 0
    );
  }
}
