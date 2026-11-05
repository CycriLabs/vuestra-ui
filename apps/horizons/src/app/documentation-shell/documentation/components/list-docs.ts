import { Component } from '@angular/core';
import { Icon } from '@vuestra/components/icon';
import { ListImports } from '@vuestra/components/list';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Icon, ListImports],
  template: `
    <demo-container>
      <demo-title>List Component</demo-title>
      <demo-description>
        The <code>vx-list</code> component stacks items with an optional icon,
        e.g. a settings menu. <code>vx-list-subheader</code> divides the list
        into labelled sections.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-list class="max-w-xs">
          <vx-list-subheader label="General" />
          @for (item of general; track item.label) {
            <a href="#" vx-list-item (click)="$event.preventDefault()">
              <vx-icon>{{ item.icon }}</vx-icon>
              {{ item.label }}
            </a>
          }
          <vx-list-subheader label="Security" />
          @for (item of security; track item.label) {
            <a href="#" vx-list-item (click)="$event.preventDefault()">
              <vx-icon>{{ item.icon }}</vx-icon>
              {{ item.label }}
            </a>
          }
        </vx-list>
      </demo-section>

      <demo-section id="plain" title="Without Icons">
        <vx-list class="max-w-xs">
          <vx-list-item>Draft</vx-list-item>
          <vx-list-item>In review</vx-list-item>
          <vx-list-item>Published</vx-list-item>
        </vx-list>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>vx-list</code>: The container of the items</li>
          <li>
            <code>vx-list-item</code>: An item, also on <code>a</code> and
            <code>button</code> elements to make it a link or an action. A
            leading <code>vx-icon</code> gets spacing.
          </li>
          <li>
            <code>vx-list-subheader</code>: Section heading with a divider
            <ul>
              <li><code>label</code>: string (required) - The heading text</li>
            </ul>
          </li>
          <li><code>ListImports</code>: All three, to import them at once</li>
        </ul>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            The list renders no list semantics. For navigation, wrap it in a
            <code>nav</code> with an <code>aria-label</code>.
          </li>
          <li>
            Use links or buttons as items when they are interactive, so they are
            reachable with the keyboard.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class ListDocs {
  protected readonly general = [
    { icon: 'person', label: 'Public profile' },
    { icon: 'language', label: 'Language' },
    { icon: 'notifications', label: 'Notifications' },
  ];
  protected readonly security = [
    { icon: 'key', label: 'Password' },
    { icon: 'devices', label: 'Sessions' },
  ];
}
