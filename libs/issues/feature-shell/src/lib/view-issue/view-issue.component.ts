import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ViewIssueStore } from './view-issue.store';

@Component({
  selector: 'view-issue',
  templateUrl: 'view-issue.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [ViewIssueStore],
})
export class ViewIssueComponent {
  issue$ = this.store.issue$;
  loading$ = this.store.loading$;

  constructor(private readonly store: ViewIssueStore) {}
}
