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
import { MenuImports } from '@vuestra/components/menu';
import { ApiErrorBox } from '@vuestra/components/notification';
import { Select } from '@vuestra/components/select';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { DashboardDto } from '@vuestra/dashboard/api';
import { WIDGET_DEFINITIONS } from '@vuestra/dashboard/widgets';
import {
  GridstackComponent,
  NgGridStackWidget,
  nodesCB,
} from 'gridstack/dist/angular';
import { DashboardStore, DraftWidget } from './dashboard.store';
import { WidgetHost } from './widget-host';
import { WidgetTitle } from './widget-title';

// the grid creates its items by selector from this static list
GridstackComponent.registerComponents([WidgetHost]);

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
    MenuImports,
    Select,
    Switch,
    GridstackComponent,
    WidgetTitle,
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
              [disabled]="!dirty() || saving()"
              (click)="onSave()"
            >
              {{ t('dashboards.actions.save') }}
            </button>
            <button
              variant="outline"
              vxButton
              [disabled]="!dirty() || saving()"
              (click)="onDiscard()"
            >
              {{ t('dashboards.actions.discard') }}
            </button>
            <button
              variant="outline"
              vxButton
              [vxMenuTrigger]="widgetMenu"
              [vxMenuTriggerDisabled]="!dashboardQuery.isSuccess()"
            >
              {{ t('dashboards.actions.addWidget') }}
            </button>
            <vx-menu #widgetMenu="ngMenu" (itemSelected)="onAddWidget($event)">
              @for (definition of definitions; track definition.type) {
                <div vxMenuItem [value]="definition.type">
                  <vx-icon aria-hidden="true" size="s">
                    {{ definition.icon }}
                  </vx-icon>
                  <widget-title [definition]="definition" />
                </div>
              }
            </vx-menu>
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

  protected readonly definitions = inject(WIDGET_DEFINITIONS);
  protected readonly gridOptions = this.store.gridOptions;
  protected readonly editMode = this.store.editMode;
  protected readonly saving = this.store.saving;
  protected readonly dirty = computed(() => this.store.workingDraft().dirty);

  constructor() {
    effect(() => {
      const dashboard = this.dashboardQuery.data();
      const gridComponent = this.gridComponent();
      if (dashboard && gridComponent) {
        gridComponent.grid?.removeAll();
        gridComponent.grid?.load(
          dashboard.widgets.map(widget => this.toGridItem(widget))
        );
      }
    });
  }

  onChange(data: nodesCB) {
    this.store.moveWidgets(data.nodes);
  }

  onAddWidget(type: string) {
    const definition = this.definitions.find(widget => widget.type === type);
    const grid = this.gridComponent()?.grid;
    if (!definition || !grid) {
      return;
    }

    const widget = this.store.createWidget(definition);
    // without a place, the grid looks for the first free one
    const node = grid.addWidget(this.toGridItem(widget))?.gridstackNode;
    this.store.addWidget({ ...widget, x: node?.x ?? 0, y: node?.y ?? 0 });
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

  /**
   * The item for the grid. Gridstack attaches its elements to it, so it is a
   * new object, which keeps the cached dashboard serializable.
   */
  private toGridItem({
    id,
    type,
    config,
    ...place
  }: Omit<DraftWidget, 'x' | 'y'> & { x?: number; y?: number }) {
    const minSize = this.definitions.find(
      definition => definition.type === type
    )?.minSize;

    return {
      id,
      x: place.x,
      y: place.y,
      w: place.w,
      h: place.h,
      minW: minSize?.w,
      minH: minSize?.h,
      component: GridstackComponent.getSelector(WidgetHost),
      props: { widgetId: id, type, config: config ?? {} },
    } satisfies NgGridStackWidget;
  }
}
