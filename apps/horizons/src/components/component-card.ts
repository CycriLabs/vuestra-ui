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
