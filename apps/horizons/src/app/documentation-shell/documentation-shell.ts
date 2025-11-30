import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { chartRoutes, componentRoutes } from './routes';

@Component({
  selector: 'documentation-shell',
  imports: [RouterOutlet, RouterLink],
  template: `
    <nav class="sidebar">
      <ul>
        <li>
          <a routerLink="/documentation/getting-started">Getting Started</a>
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
    </nav>

    <main class="main-content">
      <router-outlet />
    </main>
  `,
  styles: [
    `
      :host {
        display: grid;
        grid-template-columns: 250px 1fr;
        grid-template-areas: 'sidebar main';
      }

      .sidebar {
        grid-area: sidebar;
        padding: 2rem 1rem;
        overflow-y: auto;
      }

      .main-content {
        grid-area: main;
        padding: 2rem;
        overflow-y: auto;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumentationShell {
  readonly componentRoutes = componentRoutes;
  readonly chartRoutes = chartRoutes;
}
