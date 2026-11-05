import { Component, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@vuestra/components/sidebar';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [
    Button,
    DemoComponents,
    Icon,
    Sidebar,
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
  ],
  template: `
    <demo-container>
      <demo-title>Sidebar Component</demo-title>
      <demo-description>
        The <code>vx-sidebar</code> component is a collapsible side panel for
        the primary navigation of a layout. On wide viewports it is docked next
        to the content and pushes it aside. Below the mobile breakpoint it opens
        off-canvas as a modal panel over the content.
      </demo-description>

      <demo-section id="docked" title="Docked">
        <vx-sidebar-provider class="demo-layout" [(open)]="open">
          <vx-sidebar>
            <nav aria-label="Docked demo" class="flex flex-col gap-1 p-2">
              @for (item of items; track item) {
                <a class="rounded p-2 hover:bg-(--muted)" href="#">
                  {{ item }}
                </a>
              }
            </nav>
          </vx-sidebar>
          <vx-sidebar-inset>
            <div class="flex flex-col items-start gap-2 p-4">
              <button
                type="button"
                variant="outline"
                vx-button
                vxSidebarTrigger
              >
                <vx-icon size="s">menu</vx-icon>
                Toggle sidebar
              </button>
              <p class="text-sm">Open: {{ open() }}</p>
            </div>
          </vx-sidebar-inset>
        </vx-sidebar-provider>
      </demo-section>

      <demo-section id="off-canvas" title="Off-canvas">
        <vx-sidebar-provider class="demo-layout" mobileBreakpoint="100000">
          <vx-sidebar side="right">
            <nav aria-label="Off-canvas demo" class="flex flex-col gap-1 p-2">
              @for (item of items; track item) {
                <a class="rounded p-2 hover:bg-(--muted)" href="#">
                  {{ item }}
                </a>
              }
            </nav>
          </vx-sidebar>
          <vx-sidebar-inset>
            <div class="flex flex-col items-start gap-2 p-4">
              <button
                type="button"
                variant="outline"
                vx-button
                vxSidebarTrigger
              >
                <vx-icon size="s">menu</vx-icon>
                Open sidebar
              </button>
              <p class="text-sm">
                Forced off-canvas via a large <code>mobileBreakpoint</code>.
                Focus moves into the panel, <code>Escape</code> or a backdrop
                click closes it.
              </p>
            </div>
          </vx-sidebar-inset>
        </vx-sidebar-provider>
      </demo-section>

      <demo-section id="integration" title="Layout Integration">
        <docs-code-block language="html" [code]="example" />
      </demo-section>

      <api-docs>
        <p><code>vx-sidebar-provider</code></p>
        <ul>
          <li>
            <code>open</code>: model&lt;boolean&gt; - Open state of the docked
            sidebar (default: <code>true</code>)
          </li>
          <li>
            <code>openMobile</code>: model&lt;boolean&gt; - Open state of the
            off-canvas sidebar (default: <code>false</code>)
          </li>
          <li>
            <code>mobileBreakpoint</code>: number - Viewport width in px below
            which the sidebar opens off-canvas (default: <code>768</code>)
          </li>
          <li>
            <code>expanded</code>, <code>isMobile</code>: signals with the
            current state, <code>toggle()</code> and
            <code>setExpanded()</code> to change it
          </li>
        </ul>
        <p class="mt-2"><code>vx-sidebar</code></p>
        <ul>
          <li>
            <code>side</code>: 'left' | 'right' - Edge of the layout (default:
            <code>left</code>)
          </li>
        </ul>
        <p class="mt-2">
          <code>vxSidebarTrigger</code>: toggles the sidebar on click and sets
          <code>aria-expanded</code> and <code>aria-controls</code>.
          <code>vx-sidebar-inset</code>: the content next to the sidebar.
        </p>
        <p class="mt-2">
          Component tokens (<code>sidebar</code>), also overridable as CSS
          variables on the provider:
        </p>
        <ul>
          <li><code>--sidebar-width</code> (default: <code>16rem</code>)</li>
          <li>
            <code>--sidebar-background</code>,
            <code>--sidebar-foreground</code>, <code>--sidebar-border</code>
          </li>
          <li>
            <code>--sidebar-shadow</code>,
            <code>--sidebar-mobile-shadow</code> (off-canvas),
            <code>--sidebar-backdrop</code>
          </li>
        </ul>
        <p class="mt-2">Guidelines:</p>
        <ul>
          <li>
            Place the trigger inside the provider and give icon-only triggers an
            <code>aria-label</code>.
          </li>
          <li>
            Wrap the sidebar content in a labelled <code>nav</code> landmark.
          </li>
        </ul>
      </api-docs>
    </demo-container>
  `,
  styles: `
    .demo-layout {
      --sidebar-width: 12rem;
      width: 100%;
      height: 320px;
      border: 1px solid var(--border);
      border-radius: 0.5rem;
    }
  `,
})
export class SidebarDocs {
  protected readonly open = signal(true);
  protected readonly items = ['Dashboard', 'Projects', 'Documents', 'Settings'];

  protected readonly example = `<vx-sidebar-provider mobileBreakpoint="992" [(open)]="open">
  <header>
    <button aria-label="Toggle navigation" vxSidebarTrigger>...</button>
  </header>
  <vx-sidebar>
    <nav aria-label="Primary">...</nav>
  </vx-sidebar>
  <vx-sidebar-inset>
    <main><router-outlet /></main>
  </vx-sidebar-inset>
</vx-sidebar-provider>`;
}
