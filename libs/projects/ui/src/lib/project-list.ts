import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { DateTimeDisplayComponent } from '@eam-js/components/date-time-display';
import { CollectionDto } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { ProjectDto } from '@eam-js/projects/api';
import { ProjectStatusTag } from './project-status-tag';

@Component({
  selector: 'project-list',
  imports: [
    RouterLink,
    MatButton,
    MatIcon,
    MatPaginator,
    MatTableModule,
    TranslocoDirective,
    DateTimeDisplayComponent,
    ProjectStatusTag,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secOverview'">
      <table class="project-table" mat-table [dataSource]="projects().data">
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
    </ng-container>

    <mat-paginator
      class="project-table-paginator"
      [length]="total()"
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [pageSizeOptions]="[5, 10, 25, 100]"
      [showFirstLastButtons]="true"
      (page)="onPage($event)"
    />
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

      .project-table-paginator {
        background: var(--eamx-surface-background);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectList {
  readonly projects = input.required<CollectionDto<ProjectDto>>();
  readonly total = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly pageIndex = input.required<number>();

  readonly delete = output<ProjectDto>();
  readonly pageChange = output<PageEvent>();

  onPage(event: PageEvent) {
    this.pageChange.emit(event);
  }

  protected readonly displayedColumns = ['status', 'title', 'actions'];

  onDeleteProject(project: ProjectDto) {
    this.delete.emit(project);
  }
}
