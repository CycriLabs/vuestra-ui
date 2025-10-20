import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ICellRendererAngularComp,
  ICellRendererParams,
} from '@eam-js/components/data-grid';
import { IssuePriority } from '@eam-js/projects/api';
import { IssuePriorityTag } from './issue-priority-tag';

@Component({
  selector: 'issue-priority-grid-cell',
  imports: [IssuePriorityTag],
  template: `<issue-priority-tag [priority]="priority()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityGridCell implements ICellRendererAngularComp {
  protected readonly priority = signal<IssuePriority>('NORMAL');

  agInit(params: ICellRendererParams): void {
    if (params.value) {
      this.priority.set(params.value);
    }
  }

  refresh(): boolean {
    return false;
  }
}
