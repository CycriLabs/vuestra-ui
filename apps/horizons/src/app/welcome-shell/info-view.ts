import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardImports } from '@eam-js/components/card';

@Component({
  selector: 'info-view',
  imports: [CardImports],
  template: `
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
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InfoView {}
