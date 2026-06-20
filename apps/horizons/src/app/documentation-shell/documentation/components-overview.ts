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
import { componentRoutes } from '../routes';

@Component({
  selector: 'components-overview',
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
        <h1 class="mb-2 text-4xl font-bold">Components</h1>
        <p class="eamx-text-muted-lg">
          Beautifully designed components built with Angular. Copy, paste, and
          customize to your needs.
        </p>
      </div>

      <div class="mb-4">
        <eamx-form-field>
          <label eamx-label for="component-search">Search components</label>
          <input
            eamx-input
            id="component-search"
            placeholder="Search components..."
            type="text"
            [(ngModel)]="searchTerm"
          />
        </eamx-form-field>
      </div>

      <div class="mb-12">
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (component of components(); track component.path) {
            <component-card [component]="component" />
          } @empty {
            <eamx-notification-box type="info">
              No components found.
            </eamx-notification-box>
          }
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentsOverview {
  protected readonly searchTerm = linkedQueryParam<string>('search', {
    defaultValue: '',
  });

  protected readonly components = computed(() =>
    componentRoutes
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
