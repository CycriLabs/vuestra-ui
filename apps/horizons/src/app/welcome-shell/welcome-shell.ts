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
          <a routerLink="/documentation" vxButton>Get Started</a>
          <a routerLink="/documentation/components" variant="outline" vxButton>
            View Components
          </a>
          <a
            href="https://github.com/cycrilabs/eam-js"
            target="_blank"
            variant="outline"
            vxButton
          >
            <vx-icon>star</vx-icon> Star on GitHub
          </a>
        </div>
      </header>

      <main class="flex flex-col">
        <section class="mb-1.5 flex items-center">
          <a routerLink="/info" variant="link" vxButton> Info </a>
          <a routerLink="/examples" variant="link" vxButton> Examples </a>
          <a routerLink="/examples/dashboard" variant="link" vxButton>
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
