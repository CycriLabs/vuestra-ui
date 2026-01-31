import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { chartRoutes, componentRoutes } from './routes';

@Component({
  selector: 'documentation-sidebar',
  imports: [RouterLink],
  template: `
    <ul>
      <li>
        <a routerLink="/documentation/getting-started">Getting Started</a>
      </li>
      <li>
        <a routerLink="/documentation/components">Components</a>
      </li>
      <li>
        <a routerLink="/documentation/api">API Reference</a>
      </li>
      <li>
        <a routerLink="/documentation/guides">Guides</a>
      </li>
    </ul>

    <hr />

    <ul>
      <li>
        <a routerLink="/documentation/typography">Typography</a>
      </li>
    </ul>

    <hr />

    <ul>
      @for (route of componentRoutes; track route.path) {
        <li>
          <a [routerLink]="route.path">{{ route.title }}</a>
        </li>
      }
    </ul>

    <hr />

    <ul>
      @for (route of chartRoutes; track route.path) {
        <li>
          <a [routerLink]="route.path">{{ route.title }}</a>
        </li>
      }
    </ul>

    <hr />

    <ul>
      <li>
        <a routerLink="/documentation/changelog">Changelog</a>
      </li>
      <li>
        <a routerLink="/documentation/contributing">Contributing</a>
      </li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentationSidebar {
  readonly componentRoutes = componentRoutes;
  readonly chartRoutes = chartRoutes;
}
