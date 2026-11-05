import { Component, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  SkeletonComponent,
  SkeletonDirective,
  type SkeletonTypes,
} from '@vuestra/components/skeleton';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Button, DemoComponents, SkeletonComponent, SkeletonDirective],
  template: `
    <demo-container>
      <demo-title>Skeleton Component</demo-title>
      <demo-description>
        The <code>vx-skeleton</code> component is a placeholder in the shape of
        the content while it loads, so the layout doesn't jump. The
        <code>*vxSkeleton</code> directive swaps content for placeholders while
        a flag is set.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex items-center gap-3">
          <vx-skeleton type="circle" />
          <div class="flex grow flex-col gap-1">
            <vx-skeleton type="text" width="40%" />
            <vx-skeleton type="text" width="70%" />
          </div>
        </div>
      </demo-section>

      <demo-section id="types" title="Types">
        <div class="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3">
          @for (type of types; track type) {
            <code class="text-sm">{{ type }}</code>
            <vx-skeleton [type]="type" />
          }
        </div>
      </demo-section>

      <demo-section id="options" title="Size, Shape and Animation">
        <div class="flex flex-wrap items-center gap-4">
          <vx-skeleton size="64px" />
          <vx-skeleton height="32px" width="160px" />
          <vx-skeleton size="64px" square />
          <vx-skeleton animation="none" size="64px" />
          <vx-skeleton bordered size="64px" type="circle" />
        </div>
      </demo-section>

      <demo-section id="directive" title="Directive">
        <div class="flex flex-col gap-3">
          <button
            class="self-start"
            variant="outline"
            vxButton
            (click)="loading.set(!loading())"
          >
            {{ loading() ? 'Show content' : 'Show loading' }}
          </button>
          <div aria-live="polite" [attr.aria-busy]="loading()">
            <ul
              *vxSkeleton="
                loading();
                repeat: 3;
                type: 'text';
                width: 'rand';
                className: 'my-1'
              "
              class="list-disc ps-5 text-sm"
            >
              <li>Kick-off meeting with the customer</li>
              <li>Define the milestones</li>
              <li>Staff the team</li>
            </ul>
          </div>
        </div>
      </demo-section>

      <api-docs>
        <p><code>vx-skeleton</code>:</p>
        <ul>
          <li>
            <code>type</code>: SkeletonTypes - Shape: <code>text</code>,
            <code>rect</code> (default), <code>circle</code>, <code>icon</code>,
            or the size of a component, e.g. <code>vx-btn</code> or
            <code>vx-input</code>
          </li>
          <li>
            <code>size</code>: string - Width and height at once, e.g.
            <code>48px</code>
          </li>
          <li>
            <code>width</code>, <code>height</code>: string - Any CSS length
          </li>
          <li>
            <code>animation</code>: 'wave' | 'none' - (default:
            <code>wave</code>)
          </li>
          <li><code>square</code>: boolean - Removes the rounded corners</li>
          <li>
            <code>bordered</code>: boolean - Border in the background color,
            e.g. to separate overlapping avatars
          </li>
          <li><code>className</code>: string - Extra classes</li>
        </ul>
        <p class="mt-2"><code>*vxSkeleton</code>:</p>
        <ul>
          <li>
            <code>vxSkeleton</code>: boolean | null - Shows the placeholders
            instead of the content while true
          </li>
          <li>
            <code>repeat</code>: number - Number of placeholders (default:
            <code>1</code>)
          </li>
          <li>
            <code>type</code>, <code>height</code>, <code>className</code>: as
            above
          </li>
          <li>
            <code>width</code>: string - As above, or <code>rand</code> for a
            random width between 30% and 90%, e.g. for lines of text
          </li>
        </ul>
        <p class="mt-2">
          Component tokens (<code>skeleton</code>):
          <code>--skeleton-radius</code>, <code>--skeleton-background</code>,
          <code>--skeleton-opacity</code>, <code>--skeleton-wave</code> (the
          highlight of the wave) and <code>--skeleton-speed</code>.
        </p>
        <p class="mt-2">Accessibility:</p>
        <ul>
          <li>
            Placeholders have no text. Set <code>aria-busy="true"</code> on the
            region while it loads, so screen readers wait for the content.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
})
export class SkeletonDocs {
  protected readonly types: SkeletonTypes[] = [
    'text',
    'rect',
    'circle',
    'icon',
    'vx-btn',
    'vx-tag',
    'vx-checkbox',
    'vx-input',
  ];
  protected readonly loading = signal(true);
}
