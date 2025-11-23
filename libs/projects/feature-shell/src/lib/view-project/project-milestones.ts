import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { EmptyState } from '@eam-js/components/empty-state';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import { injectMutation } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectsRepository } from '@eam-js/projects/data-access';
import { ViewProjectStore } from './view-project-store';

@Component({
  selector: 'project-milestones',
  imports: [
    MatButton,
    MatCardModule,
    MatDivider,
    MatIconButton,
    MatIcon,
    ApiErrorBox,
    TranslocoDirective,
    SkeletonDirective,
    EmptyState,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewMilestones'">
      @if (projectQuery.isError()) {
        <eamx-api-error-box [query]="projectQuery" />
      } @else if (projectQuery.isLoading()) {
        <div *eamxSkeleton="true; height: '200px'"></div>
      } @else if (projectQuery.isSuccess()) {
        <div class="text-end mb-3">
          <button mat-stroked-button (click)="onAddMilestone($event)">
            {{ t('addMilestone') }}
          </button>
        </div>

        <mat-card appearance="outlined">
          <mat-card-content>
            @if (milestonesQuery.isLoading()) {
              <div *eamxSkeleton="true; height: '150px'"></div>
            } @else if (milestonesQuery.isError()) {
              <eamx-api-error-box [query]="milestonesQuery" />
            } @else if (milestonesQuery.isSuccess()) {
              @if (milestonesQuery.data().meta.count === 0) {
                <eamx-empty-state
                  icon="point_of_sale"
                  [text]="t('noMilestonesDescription')"
                  [title]="t('noMilestones')"
                >
                  <div class="d-flex gap-2" slot="actions">
                    <button mat-stroked-button (click)="onAddMilestone($event)">
                      <mat-icon>add</mat-icon>
                      {{ t('addMilestone') }}
                    </button>
                  </div>
                </eamx-empty-state>
              } @else {
                <div>
                  <div>Metadata</div>
                  <ul>
                    @for (
                      milestone of milestonesQuery.data().data;
                      track milestone.id
                    ) {
                      <div
                        class="d-flex justify-content-between align-items-center"
                      >
                        <div>
                          {{ milestone.version }}
                        </div>

                        <button mat-icon-button>
                          <mat-icon>more_horiz</mat-icon>
                        </button>
                      </div>

                      @if (!$last) {
                        <mat-divider class="my-2 divider" />
                      }
                    }
                  </ul>
                </div>
              }
            }
          </mat-card-content>
        </mat-card>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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

    this.store.openCreateMilestoneDialog(project);
    return false;
  }
}
