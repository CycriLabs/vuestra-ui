import {
  Component,
  computed,
  effect,
  inject,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { EmptyState } from '@vuestra/components/empty-state';
import { Label } from '@vuestra/components/form-field';
import { HeadingModule } from '@vuestra/components/heading';
import { Icon } from '@vuestra/components/icon';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DashboardDto, UpdateWidgetDto } from '@vuestra/dashboard/api';
import { GridstackComponent, nodesCB } from 'gridstack/dist/angular';
import { DashboardStore } from './dashboard.store';

@Component({
  selector: 'dashboard-display',
  imports: [
    TranslocoDirective,
    ApiErrorBox,
    Button,
    EmptyState,
    HeadingModule,
    Icon,
    Label,
    Select,
    Switch,
    GridstackComponent,
  ],
  template: `
    <ng-container *transloco="let t">
      <vx-heading>
        <vx-heading-title>{{ t('dashboard') }}</vx-heading-title>

        <vx-heading-actions>
          @if (editMode()) {
            <button
              variant="outline"
              vxButton
              [disabled]="!dirty()"
              (click)="onSave()"
            >
              {{ t('dashboards.actions.save') }}
            </button>
            <button
              variant="outline"
              vxButton
              [disabled]="!dirty()"
              (click)="onDiscard()"
            >
              {{ t('dashboards.actions.discard') }}
            </button>
            <button variant="outline" vxButton (click)="onAddWidget()">
              {{ t('dashboards.actions.addWidget') }}
            </button>
          } @else {
            <button variant="outline" vxButton (click)="onCreateDashboard()">
              {{ t('dashboards.actions.create') }}
            </button>
          }

          <label class="flex items-center" for="edit-mode" vxLabel>
            <vx-switch class="mr-2" id="edit-mode" [(checked)]="editMode" />
            {{ t('dashboards.editMode') }}
          </label>

          @if (dashboardsQuery.isLoading()) {
            {{ t('dashboards.loading') }}
          } @else if (dashboardsQuery.isError()) {
            <vx-api-error-box [query]="dashboardsQuery" />
          } @else if (dashboardsQuery.isSuccess()) {
            <vx-select
              bindLabel="name"
              [items]="dashboardsQuery.data().data"
              [placeholder]="t('dashboards.selectDashboard')"
              [style.width.px]="200"
              [value]="dashboardQuery.data()"
              (valueChange)="onSelect($event)"
            />
          }
        </vx-heading-actions>
      </vx-heading>

      @if (dashboardQuery.isEnabled()) {
        <div class="p-3">
          <div class="dashboard-container rounded-md p-1">
            @if (dashboardQuery.isLoading()) {
              {{ t('dashboards.loading') }}
            } @else if (dashboardQuery.isError()) {
              <vx-api-error-box [query]="dashboardQuery" />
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
        <vx-empty-state
          icon="dashboard"
          [text]="t('dashboards.emptyState.text')"
          [title]="t('dashboards.emptyState.title')"
        >
          <ng-container slot="actions">
            <button vxButton (click)="onCreateDashboard()">
              <vx-icon>add</vx-icon> {{ t('dashboards.emptyState.create') }}
            </button>
          </ng-container>
        </vx-empty-state>
      }
    </ng-container>
  `,
  styleUrls: ['./dashboard-display.scss'],
  encapsulation: ViewEncapsulation.None,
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
        // gridstack attaches its elements to the given nodes, so hand it
        // copies to keep the cached dashboard serializable
        gridComponent.grid?.load(
          dashboard.widgets.map(widget => ({ ...widget }))
        );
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

  onSelect(dashboard: DashboardDto | null | undefined) {
    if (dashboard) {
      this.store.selectDashboard(dashboard.id);
    }
  }

  onSave() {
    this.store.saveChanges();
  }

  onDiscard() {
    this.store.discardChanges();
  }
}
