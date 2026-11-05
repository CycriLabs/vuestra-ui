import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DemoComponents } from '../../../components/demo-components';

interface Sample {
  classes: string;
  label: string;
}

const SIZES: Sample[] = [
  { classes: 'text-xs', label: 'Captions, hints and meta data' },
  { classes: 'text-sm', label: 'Dense UI text, e.g. lists and tables' },
  { classes: 'text-base', label: 'Body text' },
  { classes: 'text-lg', label: 'Lead text' },
  { classes: 'text-xl', label: 'Section heading' },
  { classes: 'text-2xl', label: 'Page heading' },
  { classes: 'text-3xl', label: 'Large heading' },
  { classes: 'text-4xl', label: 'Display' },
];

const WEIGHTS: Sample[] = [
  { classes: 'font-normal', label: 'Normal' },
  { classes: 'font-medium', label: 'Medium' },
  { classes: 'font-semibold', label: 'Semibold' },
  { classes: 'font-bold', label: 'Bold' },
];

const COLORS: Sample[] = [
  { classes: 'text-foreground', label: 'Default text' },
  { classes: 'text-muted-foreground', label: 'Secondary information' },
  { classes: 'text-primary', label: 'Brand accents and links' },
  { classes: 'text-secondary', label: 'Secondary brand color' },
  { classes: 'text-success', label: 'Success' },
  { classes: 'text-warning', label: 'Warning' },
  { classes: 'text-destructive', label: 'Error' },
  { classes: 'text-info', label: 'Info' },
];

const SURFACES: Sample[] = [
  { classes: 'bg-primary text-primary-foreground', label: 'Primary' },
  { classes: 'bg-secondary text-secondary-foreground', label: 'Secondary' },
  { classes: 'bg-muted text-muted-foreground', label: 'Muted' },
  { classes: 'bg-card text-card-foreground border', label: 'Card' },
];

const HEADING_SNIPPET = `<h1 class="text-2xl font-semibold">Projects</h1>
<p class="text-muted-foreground text-sm">12 active, 3 archived</p>`;

const LIST_SNIPPET = `<li class="flex flex-col">
  <span class="text-sm font-medium">{{ project.name }}</span>
  <span class="text-muted-foreground text-xs">{{ project.owner }}</span>
</li>`;

const SURFACE_SNIPPET = `<div class="bg-primary text-primary-foreground rounded-lg p-4">
  Saved
</div>`;

@Component({
  imports: [DemoComponents, RouterLink],
  template: `
    <demo-container>
      <demo-title>Typography</demo-title>
      <demo-description>
        Text is styled with Tailwind's utilities: <code>text-*</code> for the
        size, <code>font-*</code> for the weight and the theme's color tokens
        such as <code>text-muted-foreground</code> for the color. The colors
        follow the active theme and the color scheme; see
        <a class="text-primary underline" routerLink="../theming">Theming</a>
        for all tokens.
      </demo-description>

      <demo-section id="sizes" title="Sizes">
        <dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3">
          @for (sample of sizes; track sample.classes) {
            <dt>
              <code>{{ sample.classes }}</code>
            </dt>
            <dd [class]="sample.classes">{{ sample.label }}</dd>
          }
        </dl>
        <p class="text-muted-foreground mt-4 text-sm">
          Headings use a size and a weight, the semantic element (<code
            >h1</code
          >
          … <code>h6</code>) gives the structure:
        </p>
        <docs-code-block language="html" [code]="headingSnippet" />
      </demo-section>

      <demo-section id="weights" title="Weights">
        <dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3">
          @for (sample of weights; track sample.classes) {
            <dt>
              <code>{{ sample.classes }}</code>
            </dt>
            <dd [class]="sample.classes">{{ sample.label }}</dd>
          }
        </dl>
      </demo-section>

      <demo-section id="colors" title="Colors">
        <dl class="grid grid-cols-[auto_1fr] items-baseline gap-x-6 gap-y-3">
          @for (sample of colors; track sample.classes) {
            <dt>
              <code>{{ sample.classes }}</code>
            </dt>
            <dd [class]="sample.classes">{{ sample.label }}</dd>
          }
        </dl>
        <p class="text-muted-foreground mt-4 text-sm">
          Muted text combines the color with a size, e.g. for the secondary line
          of a list item:
        </p>
        <docs-code-block language="html" [code]="listSnippet" />
      </demo-section>

      <demo-section id="surfaces" title="Text on Colored Surfaces">
        <div class="flex flex-col gap-3">
          @for (sample of surfaces; track sample.classes) {
            <div class="rounded-lg p-4" [class]="sample.classes">
              {{ sample.label }} - <code>{{ sample.classes }}</code>
            </div>
          }
        </div>
        <p class="text-muted-foreground mt-4 text-sm">
          A background token pairs with its <code>-foreground</code> token,
          which stays readable in both color schemes. For status messages use
          the notification box or a toast instead of the status color scales.
        </p>
        <docs-code-block language="html" [code]="surfaceSnippet" />
      </demo-section>
    </demo-container>
  `,
})
export class TypographyDocs {
  protected readonly sizes = SIZES;
  protected readonly weights = WEIGHTS;
  protected readonly colors = COLORS;
  protected readonly surfaces = SURFACES;
  protected readonly headingSnippet = HEADING_SNIPPET;
  protected readonly listSnippet = LIST_SNIPPET;
  protected readonly surfaceSnippet = SURFACE_SNIPPET;
}
