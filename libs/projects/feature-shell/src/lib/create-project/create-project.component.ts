import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UntypedFormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpError } from '@eam-js/common/http';
import { ToastService } from '@eam-js/components/toast';
import {
  ProjectDto,
  ProjectType,
  ProjectTypeNames,
} from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { BehaviorSubject, Subject } from 'rxjs';

@Component({
  selector: 'create-project',
  templateUrl: './create-project.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex flex-column' },
})
export class CreateProjectComponent {
  loading$ = new BehaviorSubject<boolean>(false);
  error$ = new Subject<string>();

  typeOptions = Object.values(ProjectType).map(type => ({
    value: type,
    label: ProjectTypeNames[type],
  }));

  createProjectForm = this.formBuilder.group({
    name: ['', Validators.required],
    type: ['', Validators.required],
    description: ['', Validators.required],
  });

  constructor(
    private readonly formBuilder: UntypedFormBuilder,
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute,
    private readonly projectsApiService: ProjectsApiService,
    private readonly toastService: ToastService
  ) {}

  onReset() {
    this.createProjectForm.reset();
  }

  onCreate() {
    if (!this.createProjectForm.valid) {
      this.createProjectForm.markAllAsTouched();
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
      message: `Project '${project.title}' was created successfully.`,
    });
    this.goToProject(project);
  }

  private goToProject(project: ProjectDto) {
    this.router.navigate(['..', project.slug], {
      relativeTo: this.activatedRoute,
    });
  }
}
