import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpError } from '@eam-js/common/http';
import { ToastService } from '@eam-js/components/toast';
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
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute,
    private readonly projectsApiService: ProjectsApiService,
    private readonly toastService: ToastService
  ) {
    this.filteredOptions$ = this.createProjectForm
      .get('type')!
      .valueChanges.pipe(
        startWith(''),
        map(value => (typeof value === 'string' ? value : value?.name)),
        map(name => (name ? this.filter(name) : this.options.slice()))
      );
  }

  private filter(name: string): ProjectType[] {
    const filterValue = name.toLowerCase();

    return this.options.filter(
      option => option.toLowerCase().indexOf(filterValue) === 0
    );
  }

  displayFn(type: ProjectType): string {
    return type || '';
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
        next: project => this.projectCreated(project),
        error: (err: HttpError) => this.error$.next(err.message),
      });
  }

  private projectCreated(project: ProjectDto) {
    this.toastService.success({
      title: 'Create Project',
      message: `Project '${project.name}' was created successfully.`,
    });
    this.goToProject(project);
  }

  private goToProject(project: ProjectDto) {
    this.router.navigate(['..', project.id], {
      relativeTo: this.activatedRoute,
    });
  }
}
