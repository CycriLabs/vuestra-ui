import { Component, signal } from '@angular/core';
import { Tag } from '@eam-js/components/tag';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Tag],
  template: `
    <demo-container>
      <demo-title>Tag Component</demo-title>
      <demo-description>
        The <code>eamx-tag</code> component displays a tag or keyword as a small
        pill. On a link or button it is clickable, e.g. to filter by the tag.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex flex-wrap gap-1">
          <eamx-tag>#idea</eamx-tag>
          <eamx-tag>#thesis</eamx-tag>
        </div>
      </demo-section>

      <demo-section id="clickable" title="Clickable">
        <div class="flex flex-wrap gap-1">
          @for (tag of tags(); track tag) {
            <button
              eamx-tag
              type="button"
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
            <eamx-tag
              removable
              [removeLabel]="'Remove #' + tag"
              (removed)="remove(tag)"
            >
              #{{ tag }}
            </eamx-tag>
          }
        </div>
      </demo-section>

      <api-docs>
        <ul>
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
      </api-docs>
    </demo-container>
  `,
})
export class TagDocs {
  protected readonly tags = signal(['idea', 'thesis', 'reading', 'travel']);
  protected readonly selected = signal<string | null>(null);

  protected remove(tag: string) {
    this.tags.update(tags => tags.filter(t => t !== tag));
  }
}
