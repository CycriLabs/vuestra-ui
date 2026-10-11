import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Label, UIFormField } from '@eam-js/components/form-field';
import { Input } from '@eam-js/components/input';
import { NotificationBox } from '@eam-js/components/notification';
import { DataRoute } from '@eam-js/core/common';
import { linkedQueryParam } from '@eam-js/utilities/inject';
import {
  ComponentCard,
  ComponentData,
} from '../../../components/component-card';
import { chartRoutes } from '../routes';

@Component({
  selector: 'charts-overview',
  imports: [
    FormsModule,
    ComponentCard,
    Input,
    Label,
    NotificationBox,
    UIFormField,
  ],
  template: `
    <div class="mx-auto max-w-6xl p-8">
      <div class="mb-8">
        <h1 class="mb-2 text-4xl font-bold">Charts</h1>
        <p class="vx-text-muted-lg">
          Data visualization components built with Angular. Copy, paste, and
          customize to your needs.
        </p>
      </div>

      <div class="mb-4">
        <vx-form-field>
          <label for="chart-search" vx-label>Search charts</label>
          <input
            id="chart-search"
            placeholder="Search charts..."
            type="text"
            vx-input
            [(ngModel)]="searchTerm"
          />
        </vx-form-field>
      </div>

      <div>
        <h2 class="mb-4 text-2xl font-semibold">Chart Components</h2>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (chart of charts(); track chart.path) {
            <component-card [component]="chart" />
          } @empty {
            <vx-notification-box type="info">
              No charts found.
            </vx-notification-box>
          }
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChartsOverview {
  protected readonly searchTerm = linkedQueryParam<string>('search', {
    defaultValue: '',
  });

  protected readonly charts = computed(() =>
    chartRoutes
      .filter(route => this.filterRoutesBySearchTerm(route))
      .map(route => this.mapRouteToCard(route))
  );

  private filterRoutesBySearchTerm(route: DataRoute): boolean {
    const term = this.searchTerm().toLowerCase();
    const title = route.title as string;
    return title?.toLowerCase().includes(term) ?? false;
  }

  private mapRouteToCard(route: DataRoute): ComponentData {
    return {
      title: (route.title as string) ?? route.path ?? '',
      path: route.path ?? '',
      description: route.data?.description ?? '',
    };
  }
}
