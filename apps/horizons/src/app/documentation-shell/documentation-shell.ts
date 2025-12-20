import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DocumentationSidebar } from './documentation-sidebar';

@Component({
  selector: 'documentation-shell',
  imports: [RouterOutlet, DocumentationSidebar],
  template: `
    <nav class="layout-sidebar">
      <documentation-sidebar />
    </nav>

    <main class="grow">
      <router-outlet />
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'layout-content',
  },
})
export class DocumentationShell {}
