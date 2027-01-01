import { computed, inject, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { injectMutation, injectQuery } from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import {
  CreateDashboardDto,
  CreateWidgetDto,
  UpdateWidgetDto,
  WidgetDto,
} from '@vuestra/dashboard/api';
import { DashboardsRepository } from '@vuestra/dashboard/data-access';
import {
  DEFAULT_WIDGETS,
  WidgetConfig,
  WidgetDefinition,
} from '@vuestra/dashboard/widgets';
import {
  injectParams,
  linkedQueryParam,
  paramToBoolean,
} from '@vuestra/utilities/inject';
import { GridStackNode, GridStackOptions } from 'gridstack';
import { PATH_PARAM_DASHBOARD_ID } from '../routes';

/** Class of the part of a widget it can be dragged by. */
export const WIDGET_HANDLE_CLASS = 'widget-handle';

/** Marks the ID of a widget that is not saved yet. */
const NEW_WIDGET_PREFIX = 'new-';

/** A widget of the draft, with a temporary ID if it is new. */
export type DraftWidget = Omit<CreateWidgetDto, 'config'> &
  Pick<WidgetDto, 'id' | 'config'>;

interface WorkingDraft {
  dirty: boolean;
  widgets?: DraftWidget[];
}

export class DashboardStore {
  readonly router = inject(Router);
  readonly repository = inject(DashboardsRepository);
  private readonly transloco = inject(TranslocoService);
  private readonly defaultWidgets = inject(DEFAULT_WIDGETS);

  private readonly dashboardId = injectParams<string>(PATH_PARAM_DASHBOARD_ID);
  readonly editMode = linkedQueryParam('editMode', {
    parse: paramToBoolean({ defaultValue: false }),
  });

  private readonly selectedDashboardId = linkedSignal(
    () => this.dashboardId() || this.dashboardsQuery.data()?.data[0]?.id || null
  );
  readonly workingDraft = linkedSignal<WorkingDraft>(() => ({
    dirty: false,
    widgets: this.dashboardQuery.data()?.widgets,
  }));

  readonly dashboardsQuery = injectQuery(() => this.repository.dashboards());
  readonly dashboardQuery = injectQuery(() => ({
    ...this.repository.dashboard(this.selectedDashboardId()!),
    enabled: !!this.selectedDashboardId(),
    structuralSharing: false,
  }));
  readonly createDashboardMutation = injectMutation(() =>
    this.repository.createDashboard()
  );
  readonly updateWidgetsMutation = injectMutation(() =>
    this.repository.updateWidgets()
  );

  /** Until the saved dashboard is loaded; saving twice would add twice. */
  readonly saving = this.updateWidgetsMutation.isPending;
  private newWidgets = 0;

  readonly gridOptions = computed<GridStackOptions>(() => ({
    margin: 5,
    minRow: 1,
    cellHeight: 70,
    columnOpts: { breakpoints: [{ w: 768, c: 1 }] },
    staticGrid: !this.editMode(),
    lazyLoad: true,
    draggable: { handle: `.${WIDGET_HANDLE_CLASS}` },
  }));

  createDefaultDashboard() {
    const defaultDashboard = {
      // stored as data, so it keeps the language it was created in
      name: this.transloco.translate('dashboards.defaultName'),
      widgets: this.defaultWidgets.map(({ type, size, config }, index) => ({
        type,
        x: 0,
        // below each other
        y: this.defaultWidgets
          .slice(0, index)
          .reduce((y, { size }) => y + size.h, 0),
        ...size,
        config,
      })),
    } satisfies CreateDashboardDto;

    this.createDashboardMutation.mutate(
      { payload: defaultDashboard },
      {
        onSuccess: () => {
          this.dashboardsQuery.refetch();
        },
      }
    );
  }

  selectDashboard(dashboardId: string) {
    this.router.navigate(['/dashboard', dashboardId]);
  }

  /**
   * A widget of the given definition without a place. It has a temporary ID,
   * so that the grid can report changes of it before it is saved.
   */
  createWidget(definition: WidgetDefinition): Omit<DraftWidget, 'x' | 'y'> {
    return {
      id: `${NEW_WIDGET_PREFIX}${++this.newWidgets}`,
      type: definition.type,
      ...definition.size,
      config: structuredClone(definition.config),
    };
  }

  addWidget(widget: DraftWidget) {
    this.updateWidgets(widgets => [...widgets, widget]);
  }

  removeWidget(id: string) {
    this.updateWidgets(widgets => widgets.filter(widget => widget.id !== id));
  }

  configureWidget(id: string, config: WidgetConfig) {
    this.updateWidgets(widgets =>
      widgets.map(widget => (widget.id === id ? { ...widget, config } : widget))
    );
  }

  /**
   * Applies place and size from the grid. Everything else stays as it is in
   * the draft, because the items of the grid can hold outdated values.
   */
  moveWidgets(nodes: GridStackNode[]) {
    const moved = new Map(nodes.map(node => [node.id, node]));
    this.updateWidgets(widgets =>
      widgets.map(widget => ({ ...widget, ...placeOf(moved.get(widget.id)) }))
    );
  }

  discardChanges() {
    const dashboardId = this.selectedDashboardId();
    const workingDraft = this.workingDraft();
    if (dashboardId && workingDraft.dirty) {
      this.workingDraft.update(cur => ({
        ...cur,
        dirty: false,
      }));
      this.repository.discardChanges(dashboardId);
    }
  }

  saveChanges() {
    const dashboardId = this.selectedDashboardId();
    const { dirty, widgets } = this.workingDraft();
    if (dashboardId && dirty && widgets && !this.saving()) {
      this.updateWidgetsMutation.mutate({
        dashboardId,
        payload: widgets.map(toUpdate),
      });
    }
  }

  private updateWidgets(update: (widgets: DraftWidget[]) => DraftWidget[]) {
    this.workingDraft.update(({ dirty, widgets }) =>
      widgets ? { dirty: true, widgets: update(widgets) } : { dirty, widgets }
    );
  }
}

function placeOf(node?: GridStackNode) {
  return (
    node && { x: node.x ?? 0, y: node.y ?? 0, w: node.w ?? 1, h: node.h ?? 1 }
  );
}

function toUpdate({ id, type, x, y, w, h, config }: DraftWidget) {
  return {
    ...(id.startsWith(NEW_WIDGET_PREFIX) ? {} : { id }),
    type,
    x,
    y,
    w,
    h,
    config: config ?? undefined,
  } satisfies UpdateWidgetDto;
}
