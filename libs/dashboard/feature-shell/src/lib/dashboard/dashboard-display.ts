import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatMiniFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import {
  MatSlideToggle,
  MatSlideToggleChange,
} from '@angular/material/slide-toggle';
import { BreadcrumbComponent } from '@eam-js/components/breadcrumb';
import { Button } from '@eam-js/components/button';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingModule } from '@eam-js/components/heading';
import { ApiErrorBox } from '@eam-js/components/notification';
import { SelectComponent } from '@eam-js/components/select';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { DashboardDto, UpdateWidgetDto } from '@eam-js/dashboard/api';
import { GridstackComponent, nodesCB } from 'gridstack/dist/angular';
import { DashboardStore } from './dashboard.store';

@Component({
  selector: 'dashboard-display',
  imports: [
    FormsModule,
    MatIcon,
    MatMiniFabButton,
    MatSlideToggle,
    TranslocoDirective,
    ApiErrorBox,
    BreadcrumbComponent,
    Button,
    EmptyState,
    HeadingModule,
    SelectComponent,
    GridstackComponent,
  ],
  template: `
    <ng-container *transloco="let t">
      <eamx-heading>
        <eamx-heading-title>{{ t('dashboard') }}</eamx-heading-title>
        <eamx-breadcrumb />

        <eamx-heading-actions>
          @if (editMode()) {
            <button
              eamxButton
              variant="outline"
              [disabled]="!dirty()"
              (click)="onSave()"
            >
              Save
            </button>
            <button
              eamxButton
              variant="outline"
              [disabled]="!dirty()"
              (click)="onDiscard()"
            >
              Discard
            </button>
            <button eamxButton variant="outline" (click)="onAddWidget()">
              Add Widget
            </button>
          } @else {
            <button eamxButton variant="outline" (click)="onCreateDashboard()">
              Create
            </button>
          }

          <mat-slide-toggle
            labelPosition="before"
            [checked]="editMode()"
            (change)="onToggleEditMode($event)"
          >
            Edit Mode
          </mat-slide-toggle>

          @if (dashboardsQuery.isLoading()) {
            Loading ...
          } @else if (dashboardsQuery.isError()) {
            <eamx-api-error-box [query]="dashboardsQuery" />
          } @else if (dashboardsQuery.isSuccess()) {
            <eamx-select
              bindLabel="name"
              placeholder="Select Dashboard"
              [items]="dashboardsQuery.data().data"
              [ngModel]="dashboardQuery.data()"
              [style.width.px]="200"
              (selectedItems)="onSelect($event)"
            />
          }
        </eamx-heading-actions>
      </eamx-heading>

      @if (dashboardQuery.isEnabled()) {
        <div class="p-3">
          <div class="dashboard-container rounded-md p-1">
            @if (dashboardQuery.isLoading()) {
              Loading....
            } @else if (dashboardQuery.isError()) {
              <eamx-api-error-box [query]="dashboardQuery" />
            }

            <gridstack
              class="gridstack"
              [class.hidden]="!dashboardQuery.isSuccess()"
              [options]="gridOptions()"
              (changeCB)="onChange($event)"
            />
          </div>
        </div>
      } @else {
        <eamx-empty-state
          icon="dashboard"
          [text]="'You do not have a dashboard yet.'"
          [title]="'No Dashboard'"
        >
          <ng-container slot="actions">
            <button mat-mini-fab (click)="onCreateDashboard()">
              <mat-icon>add</mat-icon>
            </button>
          </ng-container>
        </eamx-empty-state>
      }
    </ng-container>
  `,
  styleUrls: ['./dashboard-display.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [DashboardStore],
})
export class DashboardDisplay {
  private readonly store = inject(DashboardStore);

  private readonly gridComponent = viewChild(GridstackComponent);

  protected readonly dashboardsQuery = this.store.dashboardsQuery;
  protected readonly dashboardQuery = this.store.dashboardQuery;

  protected readonly gridOptions = this.store.gridOptions;
  protected readonly editMode = this.store.editMode;
  protected readonly dirty = computed(() => this.store.workingDraft().dirty);

  constructor() {
    effect(() => {
      const dashboard = this.dashboardQuery.data();
      const gridComponent = this.gridComponent();
      if (dashboard && gridComponent) {
        gridComponent.grid?.removeAll();
        gridComponent.grid?.load(dashboard.widgets);
      }
    });
  }

  onChange(data: nodesCB) {
    this.store.updateWorkingDraft({
      type: 'change',
      items: data.nodes as UpdateWidgetDto[],
    });
  }

  onAddWidget() {
    const gridComponent = this.gridComponent();
    if (!gridComponent) {
      return;
    }

    const node = {
      id: String(Math.random()),
      x: Math.round(12 * Math.random()),
      y: Math.round(5 * Math.random()),
      w: Math.round(1 + 3 * Math.random()),
      h: Math.round(1 + 3 * Math.random()),
      type: 'unknown',
    } satisfies UpdateWidgetDto;
    this.store.updateWorkingDraft({
      type: 'add',
      items: [node],
    });
    gridComponent.grid?.addWidget(node);
  }

  onCreateDashboard() {
    this.store.createDefaultDashboard();
  }

  onSelect(selected: DashboardDto[]) {
    const dashboard = selected[0];
    if (dashboard) {
      this.store.selectDashboard(dashboard.id);
    }
  }

  onToggleEditMode(event: MatSlideToggleChange) {
    this.store.editMode.set(event.checked);
  }

  onSave() {
    this.store.saveChanges();
  }

  onDiscard() {
    this.store.discardChanges();
  }
}
