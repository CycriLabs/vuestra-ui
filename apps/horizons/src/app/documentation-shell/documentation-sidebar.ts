import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  chartRoutes,
  componentGroups,
  generalRoutes,
  proRoutes,
} from './routes';

@Component({
  selector: 'documentation-sidebar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <ul>
      <li class="flex items-center font-bold">
        <svg
          class="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M19 9l-7 7-7-7"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>

        Sections
      </li>
      @for (route of generalRoutes; track route.path) {
        <li class="menu-item block py-1 pl-6 text-sm">
          <a routerLinkActive="vx-text-primary" [routerLink]="route.path">
            {{ route.title }}
          </a>
        </li>
      }
    </ul>

    <ul>
      <li class="flex items-center font-bold">
        <svg
          class="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M19 9l-7 7-7-7"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>

        Pro
      </li>
      @for (route of proRoutes; track route.path) {
        <li class="menu-item block py-1 pl-6 text-sm">
          <a routerLinkActive="vx-text-primary" [routerLink]="route.path">
            {{ route.title }}
          </a>
        </li>
      }
    </ul>

    <ul>
      <li class="flex items-center font-bold">
        <svg
          class="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M19 9l-7 7-7-7"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>

        Components
      </li>
      @for (group of componentGroups; track group.id) {
        <li class="menu-item block py-1 pl-6 text-sm font-semibold">
          {{ group.title }}
        </li>
        @for (route of group.routes; track route.path) {
          <li class="menu-item menu-item-nested block py-1 pl-10 text-sm">
            <a routerLinkActive="vx-text-primary" [routerLink]="route.path">
              {{ route.title }}
            </a>
          </li>
        }
      }
    </ul>

    <ul>
      <li class="flex items-center font-bold">
        <svg
          class="mr-2 h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            d="M19 9l-7 7-7-7"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
          />
        </svg>

        Charts
      </li>
      @for (route of chartRoutes; track route.path) {
        <li class="menu-item block py-1 pl-6 text-sm">
          <a routerLinkActive="vx-text-primary" [routerLink]="route.path">
            {{ route.title }}
          </a>
        </li>
      }
    </ul>
  `,
  styles: [
    `
      .menu-item {
        position: relative;
      }

      .menu-item::before {
        content: '';
        position: absolute;
        left: 0.5rem;
        top: 0;
        bottom: 0;
        width: 1px;
        background-image: linear-gradient(
          to bottom,
          var(--muted-foreground) 50%,
          transparent 50%
        );
        background-size: 1px 3px;
        background-repeat: repeat-y;
      }

      .menu-item::after {
        content: '';
        position: absolute;
        left: 0.5rem;
        top: 50%;
        width: 0.75rem;
        height: 1px;
        background-image: linear-gradient(
          to right,
          var(--muted-foreground) 50%,
          transparent 50%
        );
        background-size: 2px 1px;
        background-repeat: repeat-x;
      }

      .menu-item-nested::after {
        width: 1.75rem;
      }
    `,
  ],
  host: {
    class: 'flex flex-col gap-4',
  },
})
export class DocumentationSidebar {
  readonly generalRoutes = generalRoutes;
  readonly proRoutes = proRoutes;
  readonly componentGroups = componentGroups;
  readonly chartRoutes = chartRoutes;
}
