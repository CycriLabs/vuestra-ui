import { Component, signal } from '@angular/core';
import { Tag, TagVariant } from '@vuestra/components/tag';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Tag],
  template: `
    <demo-container>
      <demo-title>Tag Component</demo-title>
      <demo-description>
        The <code>vx-tag</code> component displays a label such as a tag,
        category or status as a small pill. On a link or button it is clickable,
        e.g. to filter by the tag.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex flex-wrap gap-1">
          <vx-tag>#idea</vx-tag>
          <vx-tag>#thesis</vx-tag>
        </div>
      </demo-section>

      <demo-section id="variants" title="Variants">
        <div class="flex flex-wrap gap-1">
          @for (variant of variants; track variant) {
            <vx-tag [variant]="variant">{{ variant }}</vx-tag>
          }
        </div>
        <div class="mt-2 flex flex-wrap gap-1">
          @for (variant of variants; track variant) {
            <vx-tag outline [variant]="variant">{{ variant }}</vx-tag>
          }
        </div>
      </demo-section>

      <demo-section id="colors" title="Colors and Icons">
        <div class="flex flex-wrap gap-1">
          <vx-tag color="#ff6347" prependIcon="restaurant">Food</vx-tag>
          <vx-tag color="#4caf50" outline prependIcon="forest"> Nature </vx-tag>
          <vx-tag appendIcon="open_in_new" color="#2196f3">Link</vx-tag>
        </div>
      </demo-section>

      <demo-section id="clickable" title="Clickable">
        <div class="flex flex-wrap gap-1">
          @for (tag of tags(); track tag) {
            <button
              type="button"
              vx-tag
              [selected]="selected() === tag"
              (click)="selected.set(selected() === tag ? null : tag)"
            >
              #{{ tag }}
            </button>
          }
        </div>
      </demo-section>

      <demo-section id="removable" title="Removable">
        <div class="flex flex-wrap gap-1">
          @for (tag of tags(); track tag) {
            <vx-tag
              removable
              [removeLabel]="'Remove #' + tag"
              (removed)="remove(tag)"
            >
              #{{ tag }}
            </vx-tag>
          }
        </div>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>variant</code>: TagVariant - Semantic color: default, primary,
            secondary, info, success, warning or error
          </li>
          <li>
            <code>color</code>: string - Any CSS color; overrides
            <code>variant</code>
          </li>
          <li>
            <code>outline</code>: boolean - Shows a border in the tag's color
          </li>
          <li>
            <code>prependIcon</code>, <code>appendIcon</code>: string - Icons
            before and after the label
          </li>
          <li>
            <code>selected</code>: boolean - Highlights the tag, e.g. as the
            active filter
          </li>
          <li>
            <code>removable</code>: boolean - Shows a remove button; not on
            links or buttons, as buttons can't be nested
          </li>
          <li>
            <code>removeLabel</code>: string - Accessible label of the remove
            button
          </li>
          <li><code>removed</code>: output - The remove button was clicked</li>
        </ul>
        <p class="mt-2">
          Component tokens (<code>tag</code>): <code>--tag-radius</code>,
          <code>--tag-font-weight</code>,
          <code>--tag-selected-background</code> for the default variant, and
          per variant (<code>primary</code>, <code>secondary</code>,
          <code>info</code>, <code>success</code>, <code>warning</code>,
          <code>error</code>) a background, foreground and border, e.g.
          <code>--tag-info-background</code>. In dark mode the variants use a
          faint tint of their color.
        </p>
      </api-docs>
    </demo-container>
  `,
})
export class TagDocs {
  protected readonly variants: TagVariant[] = [
    'default',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error',
  ];
  protected readonly tags = signal(['idea', 'thesis', 'reading', 'travel']);
  protected readonly selected = signal<string | null>(null);

  protected remove(tag: string) {
    this.tags.update(tags => tags.filter(t => t !== tag));
  }
}
