import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardImports } from '@eam-js/components/card';

export interface ComponentData {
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
      <vx-card class="h-full transition-shadow hover:shadow-md">
        <vx-card-header>
          <vx-card-title>{{ component().title }}</vx-card-title>
          <vx-card-subtitle>{{ component().description }}</vx-card-subtitle>
        </vx-card-header>
      </vx-card>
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
