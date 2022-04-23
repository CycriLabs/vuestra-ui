import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'view-issue',
  templateUrl: 'view-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ViewIssueComponent {
  constructor() {}
}
