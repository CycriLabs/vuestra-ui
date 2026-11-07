import { Component, inject } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  CommandBarButton,
  CommandBarService,
} from '@vuestra/components/command-bar';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Button, CommandBarButton, DemoComponents],
  template: `
    <demo-container>
      <demo-title>Command Bar Component</demo-title>
      <demo-description>
        The <code>vx-command-bar</code> component searches pages and actions in
        a dialog. It opens with <code>⌘K</code> / <code>Ctrl+K</code>, a
        <code>vx-command-bar-button</code> or the
        <code>CommandBarService</code>. What it finds comes from a
        <code>COMMAND_CLIENT</code> you provide, e.g. a search over the routes
        or a call to the backend.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <p class="mb-3 text-sm">
          Horizons has a command bar in its top bar, which searches these docs.
          The buttons below open it.
        </p>
        <div class="flex flex-wrap items-center gap-3">
          <vx-command-bar-button />
          <button variant="outline" vxButton (click)="commandBar.open()">
            Open with the service
          </button>
        </div>
      </demo-section>

      <demo-section id="setup" title="Setup">
        <p class="mb-3 text-sm">
          Add <code>vx-command-bar</code> once, e.g. in the app shell, and
          provide the client next to it. The <code>#quickLinks</code> template
          is shown while nothing is typed.
        </p>
        <docs-code-block language="ts" [code]="setupExample" />
      </demo-section>

      <demo-section id="client" title="Client">
        <p class="mb-3 text-sm">
          The client gets the trimmed query after typing pauses
          (<code>COMMAND_SEARCH_DEBOUNCE_MS</code>, 150 ms) and returns the
          results in the order to show them. Results are grouped by
          <code>group</code>; a result either navigates to its
          <code>url</code> or calls <code>run</code>.
        </p>
        <docs-code-block language="ts" [code]="clientExample" />
      </demo-section>

      <api-docs>
        <p><code>vx-command-bar</code>:</p>
        <ul>
          <li>
            <code>#quickLinks</code>: template - Shown in the dialog while the
            search field is empty
          </li>
          <li>Closes when a navigation starts</li>
        </ul>
        <p class="mt-2">
          <code>vx-command-bar-button</code>: Opens the command bar and shows
          the shortcut, <code>⌘K</code> on Apple devices and
          <code>Ctrl K</code> elsewhere.
        </p>
        <p class="mt-2">
          <code>CommandBarService</code>: <code>isOpen</code> (signal),
          <code>open()</code>, <code>close()</code> and <code>toggle()</code>.
        </p>
        <p class="mt-2"><code>CommandItem</code>:</p>
        <ul>
          <li>
            <code>id</code>, <code>title</code> (required),
            <code>description</code>, <code>group</code> - Title, description
            and group may be translation keys
          </li>
          <li><code>icon</code> - Name of a <code>vx-icon</code></li>
          <li>
            <code>url</code> - Navigates there when picked; <code>run</code> -
            Called when picked
          </li>
        </ul>
        <p class="mt-2">
          Component tokens (<code>commandBar</code>):
          <code>--command-bar-item-radius</code>,
          <code>--command-bar-item-active-background</code>,
          <code>--command-bar-button-radius</code>,
          <code>--command-bar-button-background</code>,
          <code>--command-bar-button-foreground</code>,
          <code>--command-bar-button-border</code> and
          <code>--command-bar-button-shadow</code>.
        </p>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            The search field is a combobox: focus stays in it, and the arrow
            keys move through the results, announced with
            <code>aria-activedescendant</code>.
          </li>
          <li>
            The number of results, an empty result and errors are announced in a
            live region.
          </li>
          <li>
            The button sets <code>aria-keyshortcuts</code> and
            <code>aria-expanded</code>.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class CommandBarDocs {
  protected readonly commandBar = inject(CommandBarService);

  protected readonly setupExample = `@Component({
  imports: [CommandBar, CommandBarButton],
  template: \`
    <vx-command-bar>
      <ng-template #quickLinks>
        <a routerLink="/projects">Projects</a>
      </ng-template>
    </vx-command-bar>

    <vx-command-bar-button />
  \`,
  providers: [{ provide: COMMAND_CLIENT, useClass: AppCommandClient }],
})
export class AppShell {}`;

  protected readonly clientExample = `export class AppCommandClient implements CommandClient {
  private readonly http = inject(HttpClient);
  private readonly theme = inject(ThemeService);
  private readonly actions: CommandItem[] = [
    {
      id: 'action:dark-mode',
      title: 'Toggle dark mode',
      group: 'Actions',
      run: () => this.theme.toggleDarkMode(),
    },
  ];

  async search({ query }: CommandQuery): Promise<CommandItem[]> {
    const projects = await firstValueFrom(
      this.http.get<Project[]>('/api/projects', { params: { q: query } })
    );
    return [
      ...projects.map(project => ({
        id: \`project:\${project.id}\`,
        title: project.name,
        group: 'Projects',
        icon: 'folder',
        url: \`/projects/\${project.id}\`,
      })),
      ...this.actions.filter(action =>
        action.title.toLowerCase().includes(query.toLowerCase())
      ),
    ];
  }
}`;
}
