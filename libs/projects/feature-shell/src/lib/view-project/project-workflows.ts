import { Component, computed, inject, linkedSignal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Card } from '@vuestra/components/card';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { CreateWorkflowDto, ProjectDto } from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { CreateProjectWorkflow } from './create-project-workflow';
import { ProjectWorkflow } from './project-workflow';
import { hasDoneState } from './workflow-overview';
import { WorkflowStatesTable } from './workflow-states-table';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'project-workflows',
  imports: [
    Card,
    TranslocoDirective,
    ApiErrorBox,
    NotificationBox,
    Button,
    Icon,
    Select,
    SkeletonDirective,
    Tag,
    CreateProjectWorkflow,
    ProjectWorkflow,
    WorkflowStatesTable,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <ng-container *transloco="let w; prefix: 'projects.secViewWorkflow'">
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
                  variant="outline"
                  vx-button
                  (click)="creating.set(false)"
                >
                  {{ t('select-existing-workflow') }}
                </button>
              }
            </create-project-workflow>
          } @else if (canEdit() || attachedWorkflowId()) {
            @if (showDoneWarning()) {
              <vx-notification-box class="mb-4" type="warning">
                <span class="font-medium">{{ w('noDoneTitle') }}</span>
                {{ w('noDoneText') }}
              </vx-notification-box>
            }

            <vx-card class="min-h-0 flex-1" flush>
              <div
                class="flex flex-wrap items-center gap-x-4 gap-y-2 border-b px-4 py-3"
              >
                @if (workflowQuery.data(); as workflow) {
                  <div class="flex min-w-0 flex-col">
                    <span class="flex items-center gap-2 font-semibold">
                      {{ workflow.name }}
                      @if (workflow.id === attachedWorkflowId()) {
                        <vx-tag outline>{{ w('attached') }}</vx-tag>
                      }
                    </span>
                    <span class="text-muted-foreground text-xs">
                      {{ w('stateCount', { count: workflow.states.length }) }}
                    </span>
                  </div>
                }
                @if (canEdit()) {
                  <div class="ms-auto flex flex-wrap items-center gap-2">
                    @if (workflowsQuery.isError()) {
                      <vx-api-error-box [query]="workflowsQuery" />
                    } @else {
                      <vx-select
                        bindLabel="name"
                        bindValue="id"
                        class="w-56"
                        [ariaLabel]="w('changeWorkflow')"
                        [clearable]="false"
                        [items]="workflows()"
                        [notFoundText]="w('noWorkflows')"
                        [placeholder]="t('select-workflow')"
                        [(value)]="selectedWorkflowId"
                      />
                    }
                    @if (canAttach()) {
                      <button
                        variant="outline"
                        vx-button
                        (click)="onAttach(project)"
                      >
                        {{ t('attach') }}
                      </button>
                    }
                    <button
                      variant="outline"
                      vx-button
                      (click)="creating.set(true)"
                    >
                      <vx-icon size="s">add</vx-icon> {{ t('new-workflow') }}
                    </button>
                  </div>
                }
              </div>

              @if (workflowQuery.isError()) {
                <vx-api-error-box [query]="workflowQuery" />
              } @else if (workflowQuery.isLoading()) {
                <div *vxSkeleton="true; height: '300px'"></div>
              } @else if (workflowQuery.isSuccess()) {
                <!-- re-create the diagram per workflow, its model is initialized once -->
                @for (workflow of [workflowQuery.data()]; track workflow.id) {
                  <project-workflow
                    class="min-h-80 flex-1"
                    [workflow]="workflow"
                  />
                  <workflow-states-table
                    class="border-t"
                    [workflow]="workflow"
                  />
                }
              }
            </vx-card>
          }
        }
      </ng-container>
    </ng-container>
  `,
  host: {
    class: 'flex flex-col h-full',
  },
})
export class ProjectWorkflows {
  private readonly repository = inject(ProjectsRepository);
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly canEdit = this.store.canEdit;
  protected readonly workflowsQuery = this.store.workflowsQuery;

  protected readonly attachedWorkflowId = computed(
    () => this.projectQuery.data()?.workflowId ?? null
  );

  /** The workflow shown in the diagram; may differ from the attached one until attached. */
  protected readonly selectedWorkflowId = linkedSignal<string | null>(() =>
    this.attachedWorkflowId()
  );

  /** Opens the editor for projects without a workflow and leaves it once one is attached. */
  protected readonly creating = linkedSignal(
    () => this.canEdit() && !this.attachedWorkflowId()
  );

  protected readonly workflowQuery = injectQuery(() =>
    this.repository.workflow(this.selectedWorkflowId() ?? '')
  );

  private readonly attachedWorkflowQuery = injectQuery(() =>
    this.repository.workflow(this.attachedWorkflowId() ?? '')
  );

  /** Warns when the shown workflow has no state in the category Done. */
  protected readonly showDoneWarning = computed(() => {
    const workflow = this.workflowQuery.data();
    return !!workflow && workflow.states.length > 0 && !hasDoneState(workflow);
  });

  /** The workflows the user can attach, and always the attached one. */
  protected readonly workflows = computed(() => {
    const attachedId = this.attachedWorkflowId();
    const workflows = (this.workflowsQuery.data()?.data ?? []).filter(
      workflow => workflow.attachable || workflow.id === attachedId
    );
    const attached = this.attachedWorkflowQuery.data();
    return !attached || workflows.some(({ id }) => id === attached.id)
      ? workflows
      : [attached, ...workflows];
  });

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
