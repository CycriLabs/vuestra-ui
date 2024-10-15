import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { LoadingButtonModule } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
import { TextEditorModule } from '@eam-js/components/text-editor';
import { ToastModule, ToastService } from '@eam-js/components/toast';
import { HttpError } from '@eam-js/core/http';
import { createPayload } from '@eam-js/core/processes';
import {
  ProjectDto,
  ProjectState,
  ProjectType,
  ProjectTypeNames,
} from '@eam-js/projects/api';
import { ProjectsApiService } from '@eam-js/projects/data-access';
import { indicate } from '@eam-js/utilities/rxjs';
import { BehaviorSubject, Subject } from 'rxjs';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    AutofocusDirective,
    BreadcrumbComponent,
    HeadingModule,
    LoadingButtonModule,
    NotificationComponent,
    SelectComponent,
    TextEditorModule,
    ToastModule,
  ],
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

  createProjectForm = new FormGroup({
    project: new FormGroup({
      title: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
      description: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
      state: new FormControl<ProjectState>(ProjectState.ACTIVE, {
        validators: Validators.required,
        nonNullable: true,
      }),
      type: new FormControl<ProjectType>(ProjectType.SOFTWARE, {
        validators: Validators.required,
        nonNullable: true,
      }),
    }),
    identifierDefinition: new FormGroup({
      pattern: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
      patternId: new FormControl<string>('', {
        validators: Validators.required,
        nonNullable: true,
      }),
    }),
  });

  constructor(
    private readonly router: Router,
    private readonly activatedRoute: ActivatedRoute,
    private readonly projectsApiService: ProjectsApiService,
    private readonly toastService: ToastService
  ) {
    const pattern = toSignal(
      this.createProjectForm.controls.identifierDefinition.controls.pattern
        .valueChanges,
      { initialValue: '' }
    );
    effect(() =>
      this.createProjectForm.controls.identifierDefinition.controls.patternId.patchValue(
        pattern()
      )
    );
  }

  onReset() {
    this.createProjectForm.reset();
  }

  onCreate() {
    if (!this.createProjectForm.valid) {
      this.createProjectForm.markAllAsTouched();
      return;
    }

    this.projectsApiService
      .create(createPayload(this.createProjectForm.getRawValue()))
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
