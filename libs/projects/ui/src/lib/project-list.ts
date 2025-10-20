import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { EmptyState } from '@eam-js/components/empty-state';
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import {
  ViewContainerComponent,
  ViewState,
} from '@eam-js/components/view-container';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectStatusTag } from './project-status-tag';

@Component({
  selector: 'project-list',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    TranslocoDirective,
    DateTimeDisplayComponent,
    EmptyState,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    ProjectStatusTag,
  ],
  template: `
    <eamx-view-container
      *transloco="let t; prefix: 'projects.secOverview'"
      [emptyTmp]="emptyTmp"
      [errorTmp]="errorTmp"
      [loadingTmp]="loadingTmp"
      [view]="view()"
      [viewTmp]="viewTmp"
    >
      <ng-template #viewTmp let-v="view">
        <table class="project-table" mat-table [dataSource]="v.data">
          <ng-container matColumnDef="status">
            <td *matCellDef="let element" mat-cell>
              <project-status-tag [state]="element.state" />
            </td>
          </ng-container>

          <ng-container matColumnDef="title">
            <td *matCellDef="let element" mat-cell>
              <a class="text-medium-strong" [routerLink]="element.slug">
                {{ element.title }}
              </a>
              <small class="d-flex gap-1 text-muted text-small">
                {{ t('createdOn') }}
                <eamx-date-time [date]="element.created" />
              </small>
            </td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <td *matCellDef="let element" mat-cell>
              <div class="d-flex justify-content-end gap-2">
                <a mat-stroked-button [routerLink]="element.slug">
                  <mat-icon>pageview</mat-icon>
                  {{ t('view') }}
                </a>
                <button mat-stroked-button (click)="onDeleteProject(element)">
                  <mat-icon>delete</mat-icon>
                  {{ t('delete') }}
                </button>
              </div>
            </td>
          </ng-container>

          <tr *matRowDef="let row; columns: displayedColumns" mat-row></tr>
        </table>
      </ng-template>

      <ng-template #emptyTmp>
        <eamx-empty-state
          icon="work"
          [text]="t('noProjectsDescription')"
          [title]="t('noProjectsTitle')"
        >
          <div class="d-flex gap-2" slot="actions">
            <button mat-stroked-button (click)="onCreateProject()">
              <mat-icon>add</mat-icon>
              {{ t('create') }}
            </button>
          </div>
        </eamx-empty-state>
      </ng-template>

      <ng-template #loadingTmp>
        <div
          *eamxSkeleton="true; repeat: 4; className: 'mb-2'; height: '36px'"
        ></div>
      </ng-template>

      <ng-template #errorTmp let-v="view">
        <eamx-notification type="error">{{ v.error }}</eamx-notification>
      </ng-template>
    </eamx-view-container>
  `,
  styles: [
    `
      .project-table {
        background: var(--eamx-surface-background);

        .mat-column-status {
          width: 110px;
          text-align: center;
        }

        .mat-column-actions {
          text-align: right;
          width: 300px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectList {
  readonly view = input.required<ViewState<ProjectDto[]> | null>();

  readonly create = output<void>();
  readonly delete = output<ProjectDto>();

  protected readonly displayedColumns = ['status', 'title', 'actions'];

  onCreateProject() {
    this.create.emit();
  }

  onDeleteProject(project: ProjectDto) {
    this.delete.emit(project);
  }
}
