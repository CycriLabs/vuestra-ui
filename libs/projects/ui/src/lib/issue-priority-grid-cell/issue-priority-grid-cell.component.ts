import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ICellRendererAngularComp,
  ICellRendererParams,
} from '@eam-js/components/data-grid';
import { IssuePriority } from '@eam-js/projects/api';
import { IssuePriorityComponent } from '../issue-priority/issue-priority.component';

@Component({
  selector: 'issue-priority-grid-cell',
  imports: [IssuePriorityComponent],
  template: `<issue-priority [priority]="priority()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssuePriorityGridCellComponent
  implements ICellRendererAngularComp
{
  protected readonly priority = signal<IssuePriority>(IssuePriority.NORMAL);

  agInit(params: ICellRendererParams): void {
    if (params.value) {
      this.priority.set(params.value);
    }
  }

  refresh(): boolean {
    return false;
  }
}
