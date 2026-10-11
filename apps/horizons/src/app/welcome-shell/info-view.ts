import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardImports } from '@eam-js/components/card';

@Component({
  selector: 'info-view',
  imports: [CardImports],
  template: `
    <section class="grid grid-cols-3 gap-4">
      <vx-card>
        <vx-card-header>
          <vx-card-title>Modern Components</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <p>Built with Angular standalone components and signals</p>
        </vx-card-content>
      </vx-card>

      <vx-card>
        <vx-card-header>
          <vx-card-title>TypeScript First</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <p>Fully typed components with excellent IntelliSense support</p>
        </vx-card-content>
      </vx-card>

      <vx-card>
        <vx-card-header>
          <vx-card-title>Accessible</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <p>Following WCAG guidelines for inclusive web experiences</p>
        </vx-card-content>
      </vx-card>

      <vx-card>
        <vx-card-header>
          <vx-card-title>Performant</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <p>Optimized for speed with OnPush change detection</p>
        </vx-card-content>
      </vx-card>

      <vx-card>
        <vx-card-header>
          <vx-card-title>Customizable</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <p>Easily styled and themed to fit your application's design</p>
        </vx-card-content>
      </vx-card>

      <vx-card>
        <vx-card-header>
          <vx-card-title>Comprehensive Docs</vx-card-title>
        </vx-card-header>

        <vx-card-content>
          <p>Detailed documentation and examples for every component</p>
        </vx-card-content>
      </vx-card>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoView {}
