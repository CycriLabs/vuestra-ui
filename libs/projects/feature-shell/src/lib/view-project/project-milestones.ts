import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Divider } from '@vuestra/components/divider';
import { EmptyState } from '@vuestra/components/empty-state';
import { isTypingInForm } from '@vuestra/components/hotkeys';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { ApiErrorBox } from '@vuestra/components/notification';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { Tag } from '@vuestra/components/tag';
import { injectMutation } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { MilestoneDto } from '@vuestra/projects/api';
import { ProjectsRepository } from '@vuestra/projects/data-access';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'project-milestones',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    MenuImports,
    SkeletonDirective,
    Tag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewMilestones'">
      @if (projectQuery.isError()) {
        <vx-api-error-box [query]="projectQuery" />
      } @else if (projectQuery.isLoading()) {
        <div *vxSkeleton="true; height: '200px'"></div>
      } @else if (projectQuery.isSuccess()) {
        <div class="mb-3 text-end">
          <button vx-button (click)="onAddMilestone($event)">
            {{ t('addMilestone') }}
          </button>
        </div>

        <vx-card>
          <vx-card-content>
            @if (milestonesQuery.isLoading()) {
              <div *vxSkeleton="true; height: '150px'"></div>
            } @else if (milestonesQuery.isError()) {
              <vx-api-error-box [query]="milestonesQuery" />
            } @else if (milestonesQuery.isSuccess()) {
              @if (milestonesQuery.data().meta.count === 0) {
                <vx-empty-state
                  icon="point_of_sale"
                  [text]="t('noMilestonesDescription')"
                  [title]="t('noMilestones')"
                >
                  <div class="flex gap-2" slot="actions">
                    <button vx-button (click)="onAddMilestone($event)">
                      <vx-icon>add</vx-icon>
                      {{ t('addMilestone') }}
                    </button>
                  </div>
                </vx-empty-state>
              } @else {
                <div>
                  <div>Metadata</div>
                  <ul class="mt-2 flex flex-col gap-2">
                    @for (
                      milestone of milestonesQuery.data().data;
                      track milestone.id
                    ) {
                      <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                          {{ milestone.version }}
                          @if (milestone.closed) {
                            <vx-tag variant="success">{{
                              t('finished')
                            }}</vx-tag>
                          }
                        </div>

                        <button
                          variant="outline"
                          vx-button
                          [attr.aria-label]="t('actions')"
                          [vxMenuTrigger]="milestoneMenu"
                        >
                          <vx-icon>more_horiz</vx-icon>
                        </button>

                        <vx-menu #milestoneMenu="ngMenu">
                          <ng-template ngMenuContent>
                            <button
                              value="edit"
                              vxMenuItem
                              (click)="onEditMilestone(milestone)"
                            >
                              <vx-icon>edit</vx-icon>
                              <span>{{ t('editMilestone') }}</span>
                            </button>
                            <button
                              value="finish"
                              vxMenuItem
                              (click)="onToggleMilestoneFinished(milestone)"
                            >
                              @if (milestone.closed) {
                                <vx-icon>replay</vx-icon>
                                <span>{{ t('reopenMilestone') }}</span>
                              } @else {
                                <vx-icon>check_circle</vx-icon>
                                <span>{{ t('finishMilestone') }}</span>
                              }
                            </button>
                            <button
                              value="delete"
                              variant="destructive"
                              vxMenuItem
                              (click)="onDeleteMilestone(milestone)"
                            >
                              <vx-icon>delete</vx-icon>
                              <span>{{ t('deleteMilestone') }}</span>
                            </button>
                          </ng-template>
                        </vx-menu>
                      </div>

                      @if (!$last) {
                        <vx-divider />
                      }
                    }
                  </ul>
                </div>
              }
            }
          </vx-card-content>
        </vx-card>
      }
    </ng-container>
  `,
})
export class ProjectMilestones {
  private readonly repository = inject(ProjectsRepository);
  private readonly store = inject(ViewProjectStore);

  protected readonly projectQuery = this.store.projectQuery;
  protected readonly milestonesQuery = this.store.milestonesQuery;

  readonly updateProjectMutation = injectMutation(() =>
    this.repository.updateProject()
  );

  onAddMilestone($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const project = this.projectQuery.data();
    if (!project) {
      return true;
    }

    this.store.openMilestoneDialog(project);
    return false;
  }

  onEditMilestone(milestone: MilestoneDto) {
    const project = this.projectQuery.data();
    if (project) {
      this.store.openMilestoneDialog(project, milestone);
    }
  }

  onToggleMilestoneFinished(milestone: MilestoneDto) {
    const project = this.projectQuery.data();
    if (project) {
      this.store.toggleMilestoneFinished(project, milestone);
    }
  }

  onDeleteMilestone(milestone: MilestoneDto) {
    const project = this.projectQuery.data();
    if (project) {
      this.store.deleteMilestoneConfirmation(project, milestone);
    }
  }
}
