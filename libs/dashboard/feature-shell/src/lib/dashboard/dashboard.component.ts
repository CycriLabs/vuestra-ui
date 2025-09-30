import {
  ChangeDetectionStrategy,
  Component,
  inject,
  ViewEncapsulation,
} from '@angular/core';
import {
  MatSlideToggle,
  MatSlideToggleChange,
} from '@angular/material/slide-toggle';
import { HeadingModule } from '@eam-js/components/heading';
import { Logger } from '@eam-js/core/logging';
import {
  elementCB,
  GridstackComponent,
  GridstackItemComponent,
  nodesCB,
} from 'gridstack/dist/angular';
import { DashboardStore } from './dashboard.store';

@Component({
  selector: 'dashboard',
  imports: [
    MatSlideToggle,
    GridstackComponent,
    GridstackItemComponent,
    HeadingModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DashboardStore],
})
export class DashboardComponent {
  private readonly store = inject(DashboardStore);
  private readonly logger = inject(Logger);

  protected readonly gridOptions = this.store.gridOptions;
  protected readonly editMode = this.store.editMode;

  /** called whenever items change size/position/etc.. */
  onChange(data: nodesCB) {
    // TODO: update our TEMPLATE list to match ?
    // NOTE: no need for dynamic as we can always use grid.save() to get latest layout, or grid.engine.nodes
    this.logger.debug(
      'change ',
      data.nodes.length > 1 ? data.nodes : data.nodes[0]
    );
  }

  onResizeStop(data: elementCB) {
    this.logger.debug('resizestop ', data.el.gridstackNode);
  }

  toggleEditMode(event: MatSlideToggleChange) {
    this.store.editMode.set(event.checked);
  }
}
