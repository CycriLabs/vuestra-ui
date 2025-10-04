import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
} from '@angular/core';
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
import { ActivatedRoute, Router } from '@angular/router';
import { AutofocusDirective } from '@eam-js/components/autofocus';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { HeadingModule } from '@eam-js/components/heading';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationComponent } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
import { TextEditorComponent } from '@eam-js/components/text-editor';
import { ToastService } from '@eam-js/components/toast';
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

@Component({
  selector: 'create-project',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    AutofocusDirective,
    BreadcrumbComponent,
    HeadingModule,
    LoadingButtonDirective,
    NotificationComponent,
    SelectComponent,
    TextEditorComponent,
  ],
  template: `
    <eamx-heading>
      <eamx-heading-title>Create Project</eamx-heading-title>
      <eamx-breadcrumb />
    </eamx-heading>

    <div class="overflow-auto">
      <mat-card class="m-3">
        <mat-card-content>
          <form
            class="w-100"
            [formGroup]="createProjectForm"
            (ngSubmit)="createProject()"
          >
            @if (error()) {
              <eamx-notification class="mb-3" type="error">
                {{ error() }}
              </eamx-notification>
            }

            <div formGroupName="project">
              <mat-form-field class="w-100">
                <input
                  eamxAutofocus
                  formControlName="title"
                  matInput
                  placeholder="Title"
                  type="text"
                />
              </mat-form-field>
            </div>

            <div formGroupName="identifierDefinition">
              <mat-form-field class="w-100">
                <input
                  formControlName="pattern"
                  matInput
                  placeholder="Issue Pattern"
                  type="text"
                />
              </mat-form-field>
            </div>

            <div formGroupName="project">
              <eamx-select
                bindValue="value"
                formControlName="type"
                placeholder="Type"
                [items]="typeOptions"
              />

              <eamx-text-editor
                formControlName="description"
                placeholder="Describe the project..."
              />
            </div>

            <div class="form--button-container">
              <button
                mat-stroked-button
                tabIndex="-1"
                [disabled]="loading()"
                (click)="onReset()"
              >
                Reset
              </button>

              <button mat-raised-button type="submit" [loading]="loading()">
                Create
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'd-flex flex-column' },
})
export class CreateProjectComponent {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly projectsApiService = inject(ProjectsApiService);
  private readonly toastService = inject(ToastService);

  protected readonly loading = signal(false);
  protected readonly error = signal('');

  protected readonly typeOptions = Object.values(ProjectType).map(type => ({
    value: type,
    label: ProjectTypeNames[type],
  }));

  protected readonly createProjectForm = new FormGroup({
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

  constructor() {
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

  createProject() {
    if (!this.createProjectForm.valid) {
      this.createProjectForm.markAllAsTouched();
      return;
    }

    this.projectsApiService
      .create(createPayload(this.createProjectForm.getRawValue()))
      .pipe(indicate(loading => this.loading.set(loading)))
      .subscribe({
        next: project => this.projectCreated(project),
        error: (err: HttpError) => this.error.set(err.message),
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
