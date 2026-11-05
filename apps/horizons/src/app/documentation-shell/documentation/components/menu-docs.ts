import { Component, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Button, DemoComponents, Icon, MenuImports],
  template: `
    <demo-container>
      <demo-title>Menu Component</demo-title>
      <demo-description>
        <code>vx-menu</code> shows a list of actions in a popup. It is built on
        the <code>&#64;angular/aria</code> menu primitives and supports keyboard
        navigation (arrow keys, Home/End, type-ahead, Escape), submenus and
        disabled items. Connect it to a trigger with
        <code>#ref="ngMenu"</code> and handle the chosen value via
        <code>(itemSelected)</code>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex items-center gap-4">
          <button variant="outline" vx-button [vxMenuTrigger]="basic">
            Options
            <vx-icon size="s">expand_more</vx-icon>
          </button>
          <p class="text-muted-foreground text-sm">
            Selected: {{ selected() ?? '–' }}
          </p>
        </div>

        <vx-menu #basic="ngMenu" (itemSelected)="selected.set($event)">
          <div value="mark-read" vxMenuItem>
            <vx-icon size="s">mark_email_read</vx-icon>
            Mark as read
          </div>
          <div value="snooze" vxMenuItem>
            <vx-icon size="s">snooze</vx-icon>
            Snooze
          </div>
          <div value="archive" vxMenuItem [disabled]="true">
            <vx-icon size="s">archive</vx-icon>
            Archive
          </div>
          <vx-menu-separator />
          <div value="delete" variant="destructive" vxMenuItem>
            <vx-icon size="s">delete</vx-icon>
            Delete
          </div>
        </vx-menu>
      </demo-section>

      <demo-section id="submenu-usage" title="Submenus and Labels">
        <button
          aria-label="More actions"
          size="icon"
          variant="outline"
          vx-button
          [vxMenuTrigger]="file"
        >
          <vx-icon size="s">more_vert</vx-icon>
        </button>

        <vx-menu #file="ngMenu" (itemSelected)="selected.set($event)">
          <vx-menu-label>Document</vx-menu-label>
          <div value="rename" vxMenuItem>Rename</div>
          <div value="duplicate" vxMenuItem>Duplicate</div>
          <div value="share" vxMenuItem [submenu]="share">Share</div>
          <div value="export" vxMenuItem [submenu]="exportMenu">Export</div>
        </vx-menu>

        <vx-menu #share="ngMenu">
          <div value="share-mail" vxMenuItem>Send by mail</div>
          <div value="share-link" vxMenuItem>Copy link</div>
        </vx-menu>

        <vx-menu #exportMenu="ngMenu">
          <div value="export-pdf" vxMenuItem>PDF</div>
          <div value="export-csv" vxMenuItem>CSV</div>
          <div value="export-xlsx" vxMenuItem>Excel</div>
        </vx-menu>
      </demo-section>

      <demo-section id="lazy-usage" title="Lazy Content">
        <p class="text-muted-foreground mb-3 text-sm">
          Wrap items in <code>&lt;ng-template ngMenuContent&gt;</code> to render
          them only once the menu is opened for the first time.
        </p>
        <button variant="outline" vx-button [vxMenuTrigger]="lazy">
          Lazy menu
        </button>

        <vx-menu #lazy="ngMenu" (itemSelected)="selected.set($event)">
          <ng-template ngMenuContent>
            @for (entry of entries; track entry) {
              <div vxMenuItem [value]="entry">{{ entry }}</div>
            }
          </ng-template>
        </vx-menu>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Trigger">
        <button
          variant="outline"
          vx-button
          vxMenuTriggerDisabled
          [vxMenuTrigger]="disabledMenu"
        >
          Disabled
        </button>

        <vx-menu #disabledMenu="ngMenu">
          <div value="never" vxMenuItem>Never shown</div>
        </vx-menu>
      </demo-section>
    </demo-container>
  `,
})
export class MenuDocs {
  protected readonly selected = signal<string | null>(null);
  protected readonly entries = ['Alpha', 'Beta', 'Gamma', 'Delta'];
}
