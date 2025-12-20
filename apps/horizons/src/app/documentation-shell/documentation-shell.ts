import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DocumentationSidebar } from './documentation-sidebar';

@Component({
  selector: 'documentation-shell',
  imports: [RouterOutlet, DocumentationSidebar],
  template: `
    <nav class="sidebar">
      <documentation-sidebar />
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
export class DocumentationShell {}
