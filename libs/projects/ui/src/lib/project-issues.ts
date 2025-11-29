import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { EmptyState } from '@eam-js/components/empty-state';
import { CollectionDto } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { IssueDto } from '@eam-js/projects/api';
import { ProjectIssue } from './project-issue';

@Component({
  selector: 'project-issues',
  imports: [
    MatButton,
    MatDivider,
    MatIcon,
    TranslocoDirective,
    EmptyState,
    ProjectIssue,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'projects.secViewProject'">
      <h4>{{ t('recentIssues') }}</h4>

      @for (issue of issues().data; track issue.businessId) {
        <project-issue [issue]="issue" />
        @if (!$last) {
          <mat-divider class="my-2 divider" />
        }
      } @empty {
        <eamx-empty-state
          icon="work"
          [text]="t('noIssuesDescription')"
          [title]="t('noIssuesTitle')"
        >
          <div class="flex gap-2" slot="actions">
            <button mat-stroked-button (click)="onCreateIssue($event)">
              <mat-icon>add</mat-icon>
              {{ t('create') }}
            </button>
          </div>
        </eamx-empty-state>
      }
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectIssues {
  readonly issues = input.required<CollectionDto<IssueDto>>();

  readonly create = output<Event>();

  onCreateIssue($event: Event) {
    this.create.emit($event);
  }
}
