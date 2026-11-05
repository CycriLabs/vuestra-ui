import { Component } from '@angular/core';
import { DashboardBlock } from './dashboard-block';
import { FormBlock } from './form-block/form-block';

@Component({
  selector: 'blocks-view',
  imports: [DashboardBlock, FormBlock],
  template: `
    <div class="m-auto flex w-full max-w-3/4 flex-col gap-8">
      <header class="flex flex-col gap-2">
        <h1 class="text-4xl font-bold">Blocks</h1>
        <p class="text-muted-foreground text-lg">
          Larger building blocks composed of multiple components.
        </p>
      </header>

      <section class="flex flex-col gap-4">
        <h2 class="text-2xl font-bold">Dashboard</h2>
        <dashboard-block />
      </section>

      <section class="flex flex-col gap-4">
        <h2 class="text-2xl font-bold">Form</h2>
        <p class="text-muted-foreground">
          A signal form with every form control. Submit to see all errors at
          once, toggle disabled and read-only to check those states.
        </p>
        <form-block />
      </section>
    </div>
  `,
  host: {
    class: 'layout-content',
  },
})
export class BlocksView {}
