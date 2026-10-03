import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
} from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectQuery } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { CreateWorkflowDto, ProjectDto } from '@eam-js/projects/api';
import { ProjectsRepository } from '@eam-js/projects/data-access';
import { CreateProjectWorkflow } from './create-project-workflow';
import { ProjectWorkflow } from './project-workflow';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'project-workflows',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    Icon,
    SelectComponent,
    SkeletonDirective,
    CreateProjectWorkflow,
    ProjectWorkflow,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      @if (projectQuery.isSuccess()) {
        @let project = projectQuery.data();

        @if (creating()) {
          <create-project-workflow
            class="min-h-0 flex-1"
            [pending]="pending()"
            [saveLabel]="t('create-and-attach')"
            (create)="onCreateAndAttach(project, $event)"
          >
            @if (workflows().length > 0) {
              <button
                class="me-auto"
                eamx-button
                variant="outline"
                (click)="creating.set(false)"
              >
                {{ t('select-existing-workflow') }}
              </button>
            }
          </create-project-workflow>
        } @else {
          <div class="mb-2 flex items-center justify-end gap-2">
            @if (workflowsQuery.isError()) {
              <eamx-api-error-box [query]="workflowsQuery" />
            } @else {
              <eamx-select
                bindLabel="name"
                bindValue="id"
                class="w-64"
                [fixedPlaceholder]="false"
                [items]="workflows()"
                [placeholder]="t('select-workflow')"
                [(value)]="selectedWorkflowId"
              />
            }
            <button
              eamx-button
              [disabled]="!canAttach()"
              (click)="onAttach(project)"
            >
              {{ t('attach') }}
            </button>
            <button eamx-button variant="outline" (click)="creating.set(true)">
              <eamx-icon>add</eamx-icon> {{ t('new-workflow') }}
            </button>
          </div>

          @if (workflowQuery.isError()) {
            <eamx-api-error-box [query]="workflowQuery" />
          } @else if (workflowQuery.isLoading()) {
            <div *eamxSkeleton="true; height: '300px'"></div>
          } @else if (workflowQuery.isSuccess()) {
            <!-- re-create the diagram per workflow, its model is initialized once -->
            @for (workflow of [workflowQuery.data()]; track workflow.id) {
              <project-workflow class="min-h-0 flex-1" [workflow]="workflow" />
            }
          }
        }
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectWorkflows {
  private readonly repository = inject(ProjectsRepository);
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly workflowsQuery = this.store.workflowsQuery;

  private readonly attachedWorkflowId = computed(
    () => this.projectQuery.data()?.workflowId ?? null
  );

  /** The workflow shown in the diagram; may differ from the attached one until attached. */
  protected readonly selectedWorkflowId = linkedSignal<string | null>(() =>
    this.attachedWorkflowId()
  );

  /** Opens the editor for projects without a workflow and leaves it once one is attached. */
  protected readonly creating = linkedSignal(() => !this.attachedWorkflowId());

  protected readonly workflowQuery = injectQuery(() =>
    this.repository.workflow(this.selectedWorkflowId() ?? '')
  );

  protected readonly workflows = computed(
    () => this.workflowsQuery.data()?.data ?? []
  );

  protected readonly pending = computed(
    () =>
      this.store.createWorkflowMutation.isPending() ||
      this.store.updateProjectMutation.isPending()
  );

  protected readonly canAttach = computed(
    () =>
      !this.pending() &&
      !!this.selectedWorkflowId() &&
      this.selectedWorkflowId() !== this.attachedWorkflowId()
  );

  protected onAttach(project: ProjectDto) {
    const workflowId = this.selectedWorkflowId();
    if (workflowId) {
      this.store.attachWorkflow(project, workflowId);
    }
  }

  protected onCreateAndAttach(
    project: ProjectDto,
    workflow: CreateWorkflowDto
  ) {
    this.store.createAndAttachWorkflow(project, workflow);
  }
}
