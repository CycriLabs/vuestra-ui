import { Component } from '@angular/core';
import { DashboardBlock } from './dashboard-block';

@Component({
  selector: 'blocks-view',
  imports: [DashboardBlock],
  template: `
    <div class="m-auto flex w-full max-w-3/4 flex-col gap-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-4xl font-bold">Blocks</h1>
        <p class="vx-text-muted-lg">
          Larger building blocks composed of multiple components.
        </p>
      </header>

      <section class="flex flex-col gap-4">
        <h2 class="text-2xl font-bold">Dashboard</h2>
        <dashboard-block />
      </section>
    </div>
  `,
  host: {
    class: 'layout-content',
  },
})
export class BlocksView {}
