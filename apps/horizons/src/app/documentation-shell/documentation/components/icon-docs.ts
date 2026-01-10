import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Icon],
  template: `
    <demo-container>
      <demo-title>Icon Component</demo-title>
      <demo-description>
        The <code>eamx-icon</code> component provides a large set of glyphs to
        provide context to various aspects of your application. For a list of
        all available icons, visit the official Material Design Icons page.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <eamx-icon>home</eamx-icon>
      </demo-section>

      <demo-section id="color" title="Color">
        <eamx-icon color="yellow">star</eamx-icon>
      </demo-section>

      <demo-section id="size" title="Size">
        <eamx-icon size="xs">star</eamx-icon>
        <eamx-icon size="s">star</eamx-icon>
        <eamx-icon size="m">star</eamx-icon>
        <eamx-icon size="l">star</eamx-icon>
        <eamx-icon size="xl">star</eamx-icon>
      </demo-section>

      <api-docs>
        <ul>
          <li><code>label</code>: string - Sets the label text</li>
          <li>
            <code>size</code>: 'xs' | 's' | 'm' | 'l' | 'xl' - Sets the size of
            the icon
          </li>
          <li><code>color</code>: string - Sets the color of the icon</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconDocs {}
