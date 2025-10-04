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
  template: `
    <eamx-heading>
      <eamx-heading-title>{{ 'Dashboard' }}</eamx-heading-title>
      <!-- <eamx-breadcrumb /> -->

      <eamx-heading-actions>
        <mat-slide-toggle
          labelPosition="before"
          [checked]="editMode()"
          (change)="toggleEditMode($event)"
        >
          Edit Mode:
        </mat-slide-toggle>
      </eamx-heading-actions>
    </eamx-heading>

    <div class="p-3">
      <div class="dashboard-container p-1 rounded-1">
        <gridstack
          class="gridstack"
          [options]="gridOptions()"
          (changeCB)="onChange($event)"
          (resizeStopCB)="onResizeStop($event)"
        >
          <gridstack-item gs-x="1" gs-y="0">item 1</gridstack-item>
          <gridstack-item gs-w="2" gs-x="3" gs-y="0"
            >item 2 wide</gridstack-item
          >
        </gridstack>
      </div>
    </div>
  `,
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
