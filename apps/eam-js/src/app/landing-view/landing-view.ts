import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { Icon } from '@eam-js/components/icon';
import { AuthService } from '@eam-js/core/auth';

interface PlatformModule {
  icon: string;
  title: string;
  description: string;
}

const MODULES: PlatformModule[] = [
  {
    icon: 'people',
    title: 'Organizations',
    description:
      'Administrate organizations and keep track of employees and their roles.',
  },
  {
    icon: 'bar_chart',
    title: 'Finances',
    description:
      'Manage accounts, transactions and budgets, and create financial reports.',
  },
  {
    icon: 'docs',
    title: 'Documents',
    description:
      'Store, organize and annotate documents in a central document manager.',
  },
  {
    icon: 'edit_note',
    title: 'Notes',
    description:
      'Capture ideas with pages, canvases, PDF annotations and research notes.',
  },
  {
    icon: 'work',
    title: 'Projects',
    description: 'Plan projects and track their issues from start to finish.',
  },
  {
    icon: 'group',
    title: 'Service Desk',
    description: 'Handle customer tickets and keep an overview of customers.',
  },
];

@Component({
  selector: 'landing-view',
  imports: [RouterLink, Button, CardImports, Icon],
  template: `
    <div class="m-auto flex max-w-6xl flex-col gap-12 p-6">
      <header class="flex flex-col items-center gap-4 py-12 text-center">
        <h1 class="text-primary text-4xl font-bold">
          Enterprise Administration & Management
        </h1>
        <p class="text-on-muted max-w-2xl text-lg">
          One platform to run your organization: people, finances, documents,
          notes, projects and customers in a single place.
        </p>

        <div class="flex flex-wrap justify-center gap-3">
          <button eamxButton (click)="onSignIn()">
            <eamx-icon>lock</eamx-icon> Sign in
          </button>
          <a eamxButton routerLink="/blog" variant="outline">Read the Blog</a>
        </div>
      </header>

      <section class="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        @for (module of modules; track module.title) {
          <eamx-card>
            <eamx-card-header>
              <eamx-icon class="text-primary">{{ module.icon }}</eamx-icon>
              <eamx-card-title>{{ module.title }}</eamx-card-title>
            </eamx-card-header>
            <eamx-card-content>
              <p>{{ module.description }}</p>
            </eamx-card-content>
          </eamx-card>
        }
      </section>
    </div>
  `,
})
export default class LandingView {
  private readonly authService = inject(AuthService);

  protected readonly modules = MODULES;

  onSignIn() {
    this.authService.signIn();
  }
}
