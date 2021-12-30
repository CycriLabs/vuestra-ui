import {
  ChangeDetectionStrategy,
  Component,
  Input,
  ViewEncapsulation,
} from '@angular/core';
import { ColDef, IDatasource, RowModelType } from './interfaces';

@Component({
  selector: 'eamx-data-grid',
  templateUrl: 'data-grid.component.html',
  styleUrls: ['data-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'd-flex flex-column eamx-data-grid' },
})
export class DataGridComponent {
  @Input() rowModelType: RowModelType = 'clientSide';
  @Input() columnDefs: ColDef[] | null | undefined = undefined;
  @Input() rowData: any[] | undefined = undefined;
  @Input() datasource: IDatasource | undefined = undefined;
}
