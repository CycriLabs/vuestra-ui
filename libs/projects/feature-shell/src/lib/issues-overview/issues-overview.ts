import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatDialogModule } from '@angular/material/dialog';
import { Button } from '@eam-js/components/button';
import {
  DataGridBuilderService,
  DataGridComponent,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
} from '@eam-js/components/data-grid';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { isTypingInForm } from '@eam-js/components/hotkeys';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { PersonAvatarGridCell } from '@eam-js/persons/shared';
import { IssueDto } from '@eam-js/projects/api';
import { IssuesApiService } from '@eam-js/projects/data-access';
import { IssuePriorityGridCell, IssueTypeGridCell } from '@eam-js/projects/ui';
import { defined } from '@eam-js/utilities/rxjs';
import { IssuesOverviewStore } from './issues-overview-store';

@Component({
  selector: 'issues-overview',
  imports: [
    MatDialogModule,
    TranslocoDirective,
    Button,
    DataGridComponent,
    HeadingActionsPortalComponent,
    Icon,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secIssuesOverview'">
      <eamx-heading-actions-portal id="projects-shell-title__portal">
        <h1>{{ t('issues') }}</h1>
      </eamx-heading-actions-portal>

      <eamx-heading-actions-portal id="projects-shell-actions__portal">
        <button eamx-button variant="outline" (click)="onCreateIssue($event)">
          <eamx-icon>create</eamx-icon> {{ t('createIssue') }}
        </button>
        <button
          eamx-button
          variant="outline"
          [disabled]="!selectionCount"
          (click)="onDeleteIssue($event)"
        >
          <eamx-icon>delete</eamx-icon> {{ t('deleteIssue') }}
          {{ selectionCount > 0 ? '(' + selectionCount + ')' : '' }}
        </button>
      </eamx-heading-actions-portal>

      <eamx-data-grid
        rowModelType="infinite"
        [columnDefs]="columnDefs"
        [datasource]="datasource"
        [getRowId]="getRowId"
        [rowSelection]="{ mode: 'multiRow', headerCheckbox: false }"
        (gridReady)="onGridReady($event)"
        (selectionChanged)="onSelectionChanged($event)"
      />
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [IssuesOverviewStore],
  host: {
    class: 'flex flex-col h-full',
    '(document:keydown.c)': 'onCreateIssue($event)',
    '(document:keydown.d)': 'onDeleteIssue($event)',
  },
})
export class IssuesOverview {
  private readonly store = inject(IssuesOverviewStore);
  private readonly dataGridBuilderService = inject<
    DataGridBuilderService<IssueDto>
  >(DataGridBuilderService);
  private readonly issuesApiService = inject(IssuesApiService);

  protected readonly columnDefs = this.dataGridBuilderService.model(
    {
      ...this.dataGridBuilderService.simple(
        'type',
        'projects.secIssuesOverview.type'
      ),
      width: 100,
      cellRenderer: IssueTypeGridCell,
    },
    this.dataGridBuilderService.link(
      'businessId',
      'projects.secIssuesOverview.key',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    this.dataGridBuilderService.link(
      'title',
      'projects.secIssuesOverview.title',
      data => `/projects/${data.project?.slug}/issues/${data.businessId}`
    ),
    {
      ...this.dataGridBuilderService.simple(
        'priority',
        'projects.secIssuesOverview.priority'
      ),
      cellRenderer: IssuePriorityGridCell,
    },
    this.dataGridBuilderService.date(
      'created',
      'projects.secIssuesOverview.created'
    ),
    this.dataGridBuilderService.date(
      'updated',
      'projects.secIssuesOverview.updated'
    ),
    this.dataGridBuilderService.date(
      'startDate',
      'projects.secIssuesOverview.startDate'
    ),
    this.dataGridBuilderService.date(
      'dueDate',
      'projects.secIssuesOverview.dueDate'
    ),
    {
      ...this.dataGridBuilderService.simple(
        'creator',
        'projects.secIssuesOverview.creator'
      ),
      cellRenderer: PersonAvatarGridCell,
    },
    {
      ...this.dataGridBuilderService.simple(
        'assignee',
        'projects.secIssuesOverview.assignee'
      ),
      cellRenderer: PersonAvatarGridCell,
    },
    {
      ...this.dataGridBuilderService.link(
        'project',
        'projects.secIssuesOverview.project',
        data => `/projects/${data.project?.slug}`
      ),
      valueGetter: 'data?.project?.title',
    }
  );
  protected readonly datasource = this.dataGridBuilderService.createDatasource(
    params =>
      this.issuesApiService.read({
        ...params,
        join: [
          { field: 'creator' },
          { field: 'assignee' },
          { field: 'project' },
        ],
      })
  );
  protected readonly getRowId = (params: GetRowIdParams) =>
    params.data.businessId;

  private selection: IssueDto[] = [];
  private gridApi?: GridApi = undefined;

  onDeleteIssue($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    return this.store.openDeleteIssuesDialog(this.selection);
  }

  onCreateIssue($event: Event) {
    if (isTypingInForm($event)) {
      return true;
    }

    const ref = this.store.openCreateIssueDialog();
    if (!ref) {
      return true;
    }

    ref
      .afterClosed()
      .pipe(defined())
      .subscribe({
        next: () => {
          if (this.gridApi) {
            this.gridApi.purgeInfiniteCache();
          }
        },
      });
    return false;
  }

  onGridReady($event: GridReadyEvent) {
    this.gridApi = $event.api;
  }

  onSelectionChanged($event: IssueDto[]) {
    this.selection = $event;
  }

  get selectionCount() {
    return this.selection.length;
  }
}
