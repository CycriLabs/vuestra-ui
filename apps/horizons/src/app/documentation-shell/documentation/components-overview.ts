import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@eam-js/components/card';
import { DataRoute } from '@eam-js/core/common';
import { chartRoutes, componentRoutes } from '../routes';

interface ComponentData {
  title: string;
  path: string;
  description: string;
}

@Component({
  selector: 'component-card',
  imports: [RouterLink, CardImports],
  template: `
    <a
      class="block h-full no-underline"
      [routerLink]="'/documentation/' + component().path"
    >
      <eamx-card class="h-full transition-shadow hover:shadow-md">
        <eamx-card-header>
          <eamx-card-title>{{ component().title }}</eamx-card-title>
          <eamx-card-subtitle>{{ component().description }}</eamx-card-subtitle>
        </eamx-card-header>
      </eamx-card>
    </a>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'h-full',
  },
})
export class ComponentCard {
  readonly component = input.required<ComponentData>();
}

@Component({
  selector: 'components-overview',
  imports: [ComponentCard],
  template: `
    <div class="mx-auto max-w-6xl p-8">
      <div class="mb-8">
        <h1 class="mb-2 text-4xl font-bold">Components</h1>
        <p class="eamx-text-muted-lg">
          Beautifully designed components built with Angular. Copy, paste, and
          customize to your needs.
        </p>
      </div>

      <div class="mb-12">
        <h2 class="mb-4 text-2xl font-semibold">UI Components</h2>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (component of components; track component.path) {
            <component-card [component]="component" />
          }
        </div>
      </div>

      @if (charts.length > 0) {
        <div>
          <h2 class="mb-4 text-2xl font-semibold">Chart Components</h2>
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            @for (chart of charts; track chart.path) {
              <component-card [component]="chart" />
            }
          </div>
        </div>
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentsOverview {
  readonly components = componentRoutes.map(route =>
    this.mapRouteToCard(route)
  );
  readonly charts = chartRoutes.map(route => this.mapRouteToCard(route));

  private mapRouteToCard(route: DataRoute): ComponentData {
    return {
      title: (route.title as string) ?? route.path ?? '',
      path: route.path ?? '',
      description: route.data?.description ?? '',
    };
  }
}
