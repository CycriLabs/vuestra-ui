import { Component } from '@angular/core';
import {
  AttributeComponent,
  AttributeListComponent,
} from '@vuestra/components/attribute-list';
import { Tag } from '@vuestra/components/tag';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [AttributeComponent, AttributeListComponent, DemoComponents, Tag],
  template: `
    <demo-container>
      <demo-title>Attribute List Component</demo-title>
      <demo-description>
        The <code>vx-attribute-list</code> component shows the properties of a
        record as rows of a label and a value, e.g. the details of a project.
        The value can be any content.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-attribute-list class="max-w-lg">
          <vx-attribute key="Name">Website relaunch</vx-attribute>
          <vx-attribute key="Lead">Alice Becker</vx-attribute>
          <vx-attribute key="Status">
            <vx-tag variant="info">Active</vx-tag>
          </vx-attribute>
          <vx-attribute key="Budget">€ 48,000</vx-attribute>
          <vx-attribute key="Description">
            New design, new CMS and a faster checkout. The old site stays online
            until the launch.
          </vx-attribute>
        </vx-attribute-list>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>vx-attribute-list</code>: The container of the rows</li>
          <li>
            <code>vx-attribute</code>: A row; the content is the value
            <ul>
              <li>
                <code>key</code>: string (required) - The label, shown in the
                first quarter
              </li>
            </ul>
          </li>
        </ul>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            The rows are plain elements, so screen readers don't announce the
            label and value as a pair. Name the labels clearly, e.g.
            <code>Lead</code> rather than an abbreviation.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class AttributeListDocs {}
