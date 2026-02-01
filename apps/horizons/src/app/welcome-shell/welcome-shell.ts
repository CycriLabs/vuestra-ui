import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';

@Component({
  selector: 'welcome-shell',
  imports: [RouterLink, RouterOutlet, Button, Icon],
  template: `
    <div class="m-auto w-full max-w-3/4">
      <header class="mb-3 flex flex-col items-center gap-4">
        <h1 class="text-primary text-4xl font-bold">
          Welcome to EAM Component Library
        </h1>
        <p class="text-lg">
          Browse the component library to see examples and documentation for
          each component.
        </p>

        <div class="flex justify-center gap-3">
          <a eamxButton routerLink="/documentation">Get Started</a>
          <a
            eamxButton
            routerLink="/documentation/components"
            variant="outline"
          >
            View Components
          </a>
          <a
            eamxButton
            href="https://github.com/cycrilabs/eam-js"
            target="_blank"
            variant="outline"
          >
            <eamx-icon>star</eamx-icon> Star on GitHub
          </a>
        </div>
      </header>

      <main class="flex flex-col">
        <section class="mb-1.5 flex items-center">
          <a eamxButton routerLink="/info" variant="link"> Info </a>
          <a eamxButton routerLink="/examples" variant="link"> Examples </a>
          <a eamxButton routerLink="/examples/dashboard" variant="link">
            Dashboard
          </a>
        </section>

        <router-outlet />
      </main>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'layout-content',
  },
})
export class WelcomeShell {}
