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
import { NotificationComponent } from '@eam-js/components/notification';
import { SkeletonDirective } from '@eam-js/components/skeleton';
import {
  ViewContainerComponent,
  ViewState,
} from '@eam-js/components/view-container';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectStatusComponent } from '../project-status/project-status.component';

@Component({
  selector: 'project-list',
  imports: [
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    DateTimeDisplayComponent,
    NotificationComponent,
    SkeletonDirective,
    ViewContainerComponent,
    ProjectStatusComponent,
  ],
  template: `
    <eamx-view-container
      [emptyTmp]="emptyTmp"
      [errorTmp]="errorTmp"
      [loadingTmp]="loadingTmp"
      [view]="view()"
      [viewTmp]="viewTmp"
    >
      <ng-template #viewTmp let-v="view">
        <table class="project-table" mat-table [dataSource]="v.data">
          <ng-container matColumnDef="active">
            <td *matCellDef="let element" mat-cell>
              <project-status [state]="element.state" />
            </td>
          </ng-container>

          <ng-container matColumnDef="name">
            <td *matCellDef="let element" class="project-name" mat-cell>
              <a [routerLink]="element.slug">{{ element.title }}</a>
              <small class="d-flex">
                Created on
                <eamx-date-time class="ml-1" [date]="element.created" />
              </small>
            </td>
          </ng-container>

          <ng-container class="project-actions" matColumnDef="actions">
            <td *matCellDef="let element" mat-cell>
              <a mat-stroked-button [routerLink]="element.slug">
                <mat-icon>pageview</mat-icon>
                View
              </a>
              <button mat-stroked-button (click)="deleteProject(element)">
                <mat-icon>delete</mat-icon>
                Delete
              </button>
            </td>
          </ng-container>

          <tr *matRowDef="let row; columns: displayedColumns" mat-row></tr>
        </table>
      </ng-template>

      <ng-template #emptyTmp>
        <eamx-notification type="info">No projects available</eamx-notification>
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
        width: 100%;

        .cdk-column-name {
          a {
            font-size: 14px;
            font-weight: 600;
          }

          small {
            font-size: 0.8rem;
          }
        }

        .cdk-column-actions a {
          margin-right: 8px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectListComponent {
  readonly view = input.required<ViewState<ProjectDto[]> | null>();

  readonly delete = output<ProjectDto>();

  protected readonly displayedColumns = ['active', 'name', 'actions'];

  deleteProject(project: ProjectDto) {
    this.delete.emit(project);
  }
}
