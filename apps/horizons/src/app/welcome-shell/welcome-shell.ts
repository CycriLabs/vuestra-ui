import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Icon } from '@eam-js/components/icon';

@Component({
  selector: 'welcome-shell',
  imports: [RouterLink, Button, ...CardImports, Icon],
  template: `
    <div class="m-auto max-w-3/4">
      <header class="mb-3 space-y-3 text-center">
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

      <main class="space-y-4">
        <section class="grid grid-cols-3 gap-4">
          <eamx-card>
            <eamx-card-header>
              <eamx-card-title>Modern Components</eamx-card-title>
            </eamx-card-header>

            <eamx-card-content>
              <p>Built with Angular standalone components and signals</p>
            </eamx-card-content>
          </eamx-card>

          <eamx-card>
            <eamx-card-header>
              <eamx-card-title>TypeScript First</eamx-card-title>
            </eamx-card-header>

            <eamx-card-content>
              <p>Fully typed components with excellent IntelliSense support</p>
            </eamx-card-content>
          </eamx-card>

          <eamx-card>
            <eamx-card-header>
              <eamx-card-title>Accessible</eamx-card-title>
            </eamx-card-header>

            <eamx-card-content>
              <p>Following WCAG guidelines for inclusive web experiences</p>
            </eamx-card-content>
          </eamx-card>

          <eamx-card>
            <eamx-card-header>
              <eamx-card-title>Performant</eamx-card-title>
            </eamx-card-header>

            <eamx-card-content>
              <p>Optimized for speed with OnPush change detection</p>
            </eamx-card-content>
          </eamx-card>

          <eamx-card>
            <eamx-card-header>
              <eamx-card-title>Customizable</eamx-card-title>
            </eamx-card-header>

            <eamx-card-content>
              <p>Easily styled and themed to fit your application's design</p>
            </eamx-card-content>
          </eamx-card>

          <eamx-card>
            <eamx-card-header>
              <eamx-card-title>Comprehensive Docs</eamx-card-title>
            </eamx-card-header>

            <eamx-card-content>
              <p>Detailed documentation and examples for every component</p>
            </eamx-card-content>
          </eamx-card>
        </section>
      </main>
    </div>
  `,
  styles: `
    .getting-started {
      text-align: center;
      padding: 2rem;
      background: #f5f5f5;
      border-radius: 8px;
    }

    .getting-started h2 {
      margin-bottom: 1rem;
      color: #333;
    }

    .getting-started p {
      color: #666;
      font-size: 1.1rem;
      margin-bottom: 1.5rem;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomeShell {}
