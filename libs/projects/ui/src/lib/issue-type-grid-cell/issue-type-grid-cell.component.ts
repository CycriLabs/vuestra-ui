import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  ICellRendererAngularComp,
  ICellRendererParams,
} from '@eam-js/components/data-grid';
import { IssueType } from '@eam-js/projects/api';
import { IssueTypeComponent } from '../issue-type/issue-type.component';

@Component({
  selector: 'issue-type-grid-cell',
  imports: [IssueTypeComponent],
  template: `<issue-type [type]="type()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IssueTypeGridCellComponent implements ICellRendererAngularComp {
  readonly type = signal<IssueType>(IssueType.FEATURE);

  agInit(params: ICellRendererParams): void {
    if (params.value) {
      this.type.set(params.value);
    }
  }

  refresh(): boolean {
    return false;
  }
}
