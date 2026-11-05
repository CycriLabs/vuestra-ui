import { Component } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [DemoComponents, Button, Icon],
  template: `
    <demo-container>
      <demo-title>Icon Component</demo-title>
      <demo-description>
        The <code>vx-icon</code> component provides a large set of glyphs to
        provide context to various aspects of your application. For a list of
        all available icons, visit the official Material Design Icons page.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <vx-icon>home</vx-icon>
      </demo-section>

      <demo-section id="color" title="Color">
        <vx-icon color="yellow">star</vx-icon>
      </demo-section>

      <demo-section id="size" title="Size">
        <vx-icon size="xs">star</vx-icon>
        <vx-icon size="s">star</vx-icon>
        <vx-icon size="m">star</vx-icon>
        <vx-icon size="l">star</vx-icon>
        <vx-icon size="xl">star</vx-icon>
      </demo-section>

      <demo-section id="accessibility" title="Accessibility">
        <p class="mb-4">
          Icons are decorative and hidden from assistive technology, so the
          ligature name is not read out. Label the surrounding control instead,
          e.g. an icon-only button with <code>aria-label</code>. An icon that
          conveys information on its own gets a <code>label</code> and is
          exposed as an image with that name.
        </p>
        <div class="flex items-center gap-4">
          <button aria-label="Delete" size="icon" variant="outline" vxButton>
            <vx-icon size="s">delete</vx-icon>
          </button>
          <vx-icon label="Bug">bug_report</vx-icon>
        </div>
      </demo-section>

      <api-docs>
        <ul>
          <li>
            <code>label</code>: string - Exposes the icon as an image with this
            name; without it, the icon is hidden from assistive technology
          </li>
          <li>
            <code>size</code>: 'xs' | 's' | 'm' | 'l' | 'xl' - Sets the size of
            the icon
          </li>
          <li><code>color</code>: string - Sets the color of the icon</li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class IconDocs {}
