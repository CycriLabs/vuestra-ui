import { Component, input, output } from '@angular/core';
import { CollectionDto } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import { Divider } from '@vuestra/components/divider';
import { EmptyState } from '@vuestra/components/empty-state';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { IssueDto } from '@vuestra/projects/api';
import { ProjectIssue } from './project-issue';

@Component({
  selector: 'project-issues',
  imports: [
    TranslocoDirective,
    Button,
    Divider,
    EmptyState,
    Icon,
    ProjectIssue,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <h4 class="text-xl font-semibold">{{ t('recentIssues') }}</h4>

      @for (issue of issues().data; track issue.businessId) {
        <project-issue [issue]="issue" />

        @if (!$last) {
          <vx-divider />
        }
      } @empty {
        <vx-empty-state
          icon="work"
          [text]="t('noIssuesDescription')"
          [title]="t('noIssuesTitle')"
        >
          <div class="flex gap-2" slot="actions">
            <button variant="outline" vx-button (click)="onCreateIssue($event)">
              <vx-icon>add</vx-icon>
              {{ t('create') }}
            </button>
          </div>
        </vx-empty-state>
      }
    </ng-container>
  `,
  host: {
    class: 'flex flex-col gap-2',
  },
})
export class ProjectIssues {
  readonly issues = input.required<CollectionDto<IssueDto>>();

  readonly create = output<Event>();

  onCreateIssue($event: Event) {
    this.create.emit($event);
  }
}
