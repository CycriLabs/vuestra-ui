import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { IssueDto, IssueTypeNames } from '@eam-js/issues/api';

@Component({
  selector: 'issue-details',
  templateUrl: './issue-details.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueDetailsComponent {
  @Input() issue: IssueDto | null = null;
  @Input() loading = false;

  get type() {
    return this.issue?.type ? IssueTypeNames[this.issue.type] || '' : '';
  }
}
