import { Component, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Label } from '@vuestra/components/form-field';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
  SelectScrollToEndEvent,
} from '@vuestra/components/select';
import { DemoComponents } from '../../../../components/demo-components';

interface Framework {
  id: string;
  name: string;
  language: string;
}

const FRAMEWORKS: Framework[] = [
  { id: 'angular', name: 'Angular', language: 'TypeScript' },
  { id: 'astro', name: 'Astro', language: 'TypeScript' },
  { id: 'django', name: 'Django', language: 'Python' },
  { id: 'laravel', name: 'Laravel', language: 'PHP' },
  { id: 'nest', name: 'NestJS', language: 'TypeScript' },
  { id: 'next', name: 'Next.js', language: 'TypeScript' },
  { id: 'nuxt', name: 'Nuxt', language: 'TypeScript' },
  { id: 'quarkus', name: 'Quarkus', language: 'Java' },
  { id: 'rails', name: 'Ruby on Rails', language: 'Ruby' },
  { id: 'remix', name: 'Remix', language: 'TypeScript' },
  { id: 'spring', name: 'Spring Boot', language: 'Java' },
  { id: 'svelte', name: 'SvelteKit', language: 'TypeScript' },
];

@Component({
  imports: [
    Button,
    DemoComponents,
    Label,
    Select,
    SelectLabelDef,
    SelectOptionDef,
  ],
  template: `
    <demo-container>
      <demo-title>Select Component</demo-title>
      <demo-description>
        <code>vx-select</code> is a searchable select built on
        <code>&#64;angular/aria</code> combobox and listbox primitives. It
        supports single and multiple selection, custom templates and incremental
        loading, and works with signal forms via <code>[formField]</code>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="grid w-80 gap-3">
          <label for="framework" vxLabel>Framework</label>
          <vx-select
            bindLabel="name"
            bindValue="id"
            id="framework"
            placeholder="Select a framework"
            [items]="frameworks"
            [(value)]="single"
          />

          <p class="text-muted-foreground text-sm">
            Value: {{ single() ?? 'null' }}
          </p>
        </div>
      </demo-section>

      <demo-section id="multiple-usage" title="Multiple Selection">
        <div class="grid w-80 gap-3">
          <vx-select
            bindLabel="name"
            bindValue="id"
            multiple
            placeholder="Select frameworks"
            [items]="frameworks"
            [(value)]="many"
          />
          <p class="text-muted-foreground text-sm">Value: {{ many() }}</p>
        </div>
      </demo-section>

      <demo-section id="non-searchable-usage" title="Without Search">
        <div class="grid w-80 gap-3">
          <vx-select
            bindLabel="name"
            bindValue="id"
            placeholder="Select a framework"
            [items]="frameworks"
            [searchable]="false"
          />
          <vx-select
            bindLabel="name"
            bindValue="id"
            multiple
            placeholder="Select frameworks"
            [items]="frameworks"
            [searchable]="false"
          />
          <p class="text-muted-foreground text-sm">
            Focus the field and type to jump to an option.
          </p>
        </div>
      </demo-section>

      <demo-section id="template-usage" title="Custom Templates">
        <div class="w-80">
          <vx-select
            bindLabel="name"
            placeholder="Select a framework"
            [items]="frameworks"
          >
            <ng-template let-item vxSelectLabel>
              {{ item.name }}
              <span class="text-muted-foreground">({{ item.language }})</span>
            </ng-template>
            <ng-template let-item vxSelectOption>
              <div class="flex flex-col">
                <span>{{ item.name }}</span>
                <span class="text-muted-foreground text-xs">{{
                  item.language
                }}</span>
              </div>
            </ng-template>
          </vx-select>
        </div>
      </demo-section>

      <demo-section id="lazy-usage" title="Incremental Loading">
        <div class="w-80">
          <vx-select
            bindLabel="name"
            placeholder="Scroll to load more"
            [items]="lazyItems()"
            [loading]="loading()"
            (scrollToEnd)="loadMore($event)"
          />
        </div>
      </demo-section>

      <demo-section id="sizes-usage" title="Sizes">
        <p class="text-muted-foreground mb-4 text-sm">
          <code>size</code> is <code>sm</code>, <code>default</code> or
          <code>lg</code> and matches the height of a button with the same size.
        </p>
        <div class="grid gap-3">
          @for (size of sizes; track size) {
            <div class="flex items-center gap-2">
              <vx-select
                bindLabel="name"
                bindValue="id"
                class="w-60"
                placeholder="Select a framework"
                [items]="frameworks"
                [size]="size"
              />
              <button type="button" variant="outline" vxButton [size]="size">
                {{ size }}
              </button>
            </div>
          }
        </div>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled">
        <div class="w-80">
          <vx-select
            bindLabel="name"
            disabled
            placeholder="Select a framework"
            [items]="frameworks"
          />
        </div>
      </demo-section>
    </demo-container>
  `,
})
export class SelectDocs {
  protected readonly frameworks = FRAMEWORKS;
  protected readonly sizes = ['sm', 'default', 'lg'] as const;
  protected readonly single = signal<string | null>('angular');
  protected readonly many = signal<string[] | null>(['next', 'nuxt']);

  protected readonly lazyItems = signal(createItems(0, 20));
  protected readonly loading = signal(false);

  protected loadMore({ itemSize }: SelectScrollToEndEvent) {
    if (itemSize >= 200) {
      return;
    }
    this.loading.set(true);
    setTimeout(() => {
      this.lazyItems.update(items => [...items, ...createItems(itemSize, 20)]);
      this.loading.set(false);
    }, 500);
  }
}

function createItems(offset: number, count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: offset + i,
    name: `Item ${offset + i + 1}`,
  }));
}
