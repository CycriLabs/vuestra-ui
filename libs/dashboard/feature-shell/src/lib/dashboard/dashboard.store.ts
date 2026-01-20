import { computed, inject, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { injectMutation, injectQuery } from '@eam-js/core/http';
import {
  CreateDashboardDto,
  DashboardDto,
  UpdateWidgetDto,
  WidgetDto,
} from '@eam-js/dashboard/api';
import { DashboardsRepository } from '@eam-js/dashboard/data-access';
import {
  injectParam,
  linkedQueryParam,
  paramToBoolean,
} from '@eam-js/utilities/inject';
import { GridStackOptions } from 'gridstack';
import { PATH_PARAM_DASHBOARD_ID } from '../routes';

export class DashboardStore {
  readonly router = inject(Router);
  readonly repository = inject(DashboardsRepository);

  private readonly dashboardId = injectParam<string | undefined>(
    PATH_PARAM_DASHBOARD_ID
  );
  readonly editMode = linkedQueryParam('editMode', {
    parse: paramToBoolean({ defaultValue: false }),
  });

  private readonly selectedDashboardId = linkedSignal(
    () => this.dashboardId() || this.dashboardsQuery.data()?.data[0]?.id || null
  );
  readonly workingDraft = linkedSignal(() => ({
    dirty: false,
    dashboard: structuredClone(this.dashboardQuery.data()),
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

  readonly gridOptions = computed<GridStackOptions>(() => ({
    margin: 5,
    minRow: 1,
    cellHeight: 70,
    columnOpts: { breakpoints: [{ w: 768, c: 1 }] },
    staticGrid: !this.editMode(),
  }));

  createDefaultDashboard() {
    const defaultDashboard = {
      name: 'My Dashboard',
      widgets: [
        { type: 'projects', x: 0, y: 0, w: 6, h: 4, config: {} },
        { type: 'project-issues', x: 6, y: 0, w: 6, h: 4, config: {} },
      ],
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

  updateWorkingDraft(update: {
    type: 'change' | 'add';
    items: UpdateWidgetDto[];
  }) {
    const current = this.workingDraft().dashboard;
    if (!current) {
      return;
    }

    const updatedDashboard = structuredClone(current);
    if (update.type === 'add') {
      const items = update.items.map(item => ({
        ...this.createWidgetUpdate(item),
        id: undefined,
      }));
      updatedDashboard.widgets.push(...(items as unknown as WidgetDto[]));
    } else if (update.type === 'change') {
      const existingWidgets = updatedDashboard.widgets.reduce(
        (acc, widget) => {
          acc[widget.id] = widget;
          return acc;
        },
        {} as Record<string, UpdateWidgetDto>
      );

      update.items
        .map(item => this.createWidgetUpdate(item))
        .forEach(item => {
          if (existingWidgets[item.id]) {
            Object.assign(existingWidgets[item.id], item);
          }
        });
    }

    this.workingDraft.set({
      dirty: true,
      dashboard: updatedDashboard,
    });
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
    if (dashboardId && this.workingDraft().dirty) {
      this.updateWidgetsMutation.mutate({
        dashboardId,
        payload: this.createWidgetUpdates(this.workingDraft().dashboard),
      });
    }
  }

  private createWidgetUpdates(dashboard?: DashboardDto): UpdateWidgetDto[] {
    return dashboard
      ? dashboard.widgets.map(widget => this.createWidgetUpdate(widget))
      : [];
  }

  private createWidgetUpdate(
    widget: WidgetDto | UpdateWidgetDto
  ): UpdateWidgetDto {
    return {
      id: widget.id,
      x: widget.x,
      y: widget.y,
      w: widget.w,
      h: widget.h,
      type: widget.type,
      config: widget.config,
    };
  }
}
