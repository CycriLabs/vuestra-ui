import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { CollectionDto } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import { Divider } from '@eam-js/components/divider';
import { EmptyState } from '@eam-js/components/empty-state';
import { Icon } from '@eam-js/components/icon';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto } from '@eam-js/projects/api';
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
          <eamx-divider />
        }
      } @empty {
        <eamx-empty-state
          icon="work"
          [text]="t('noIssuesDescription')"
          [title]="t('noIssuesTitle')"
        >
          <div class="flex gap-2" slot="actions">
            <button
              eamx-button
              variant="outline"
              (click)="onCreateIssue($event)"
            >
              <eamx-icon>add</eamx-icon>
              {{ t('create') }}
            </button>
          </div>
        </eamx-empty-state>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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
