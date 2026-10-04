import { Component, signal } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { DemoComponents } from '../../../../components/demo-components';

@Component({
  imports: [Button, DemoComponents, Icon, MenuImports],
  template: `
    <demo-container>
      <demo-title>Menu Component</demo-title>
      <demo-description>
        <code>eamx-menu</code> shows a list of actions in a popup. It is built
        on the <code>&#64;angular/aria</code> menu primitives and supports
        keyboard navigation (arrow keys, Home/End, type-ahead, Escape), submenus
        and disabled items. Connect it to a trigger with
        <code>#ref="ngMenu"</code> and handle the chosen value via
        <code>(itemSelected)</code>.
      </demo-description>

      <demo-section id="basic-usage" title="Basic Usage">
        <div class="flex items-center gap-4">
          <button eamx-button variant="outline" [eamxMenuTrigger]="basic">
            Options
            <eamx-icon size="s">expand_more</eamx-icon>
          </button>
          <p class="text-on-muted text-sm">Selected: {{ selected() ?? '–' }}</p>
        </div>

        <eamx-menu #basic="ngMenu" (itemSelected)="selected.set($event)">
          <div eamxMenuItem value="mark-read">
            <eamx-icon size="s">mark_email_read</eamx-icon>
            Mark as read
          </div>
          <div eamxMenuItem value="snooze">
            <eamx-icon size="s">snooze</eamx-icon>
            Snooze
          </div>
          <div eamxMenuItem value="archive" [disabled]="true">
            <eamx-icon size="s">archive</eamx-icon>
            Archive
          </div>
          <eamx-menu-separator />
          <div eamxMenuItem value="delete" variant="destructive">
            <eamx-icon size="s">delete</eamx-icon>
            Delete
          </div>
        </eamx-menu>
      </demo-section>

      <demo-section id="submenu-usage" title="Submenus and Labels">
        <button
          eamx-button
          size="icon"
          variant="outline"
          [eamxMenuTrigger]="file"
        >
          <eamx-icon size="s">more_vert</eamx-icon>
        </button>

        <eamx-menu #file="ngMenu" (itemSelected)="selected.set($event)">
          <eamx-menu-label>Document</eamx-menu-label>
          <div eamxMenuItem value="rename">Rename</div>
          <div eamxMenuItem value="duplicate">Duplicate</div>
          <div eamxMenuItem value="share" [submenu]="share">Share</div>
          <div eamxMenuItem value="export" [submenu]="exportMenu">Export</div>
        </eamx-menu>

        <eamx-menu #share="ngMenu">
          <div eamxMenuItem value="share-mail">Send by mail</div>
          <div eamxMenuItem value="share-link">Copy link</div>
        </eamx-menu>

        <eamx-menu #exportMenu="ngMenu">
          <div eamxMenuItem value="export-pdf">PDF</div>
          <div eamxMenuItem value="export-csv">CSV</div>
          <div eamxMenuItem value="export-xlsx">Excel</div>
        </eamx-menu>
      </demo-section>

      <demo-section id="lazy-usage" title="Lazy Content">
        <p class="text-on-muted mb-3 text-sm">
          Wrap items in <code>&lt;ng-template ngMenuContent&gt;</code> to render
          them only once the menu is opened for the first time.
        </p>
        <button eamx-button variant="outline" [eamxMenuTrigger]="lazy">
          Lazy menu
        </button>

        <eamx-menu #lazy="ngMenu" (itemSelected)="selected.set($event)">
          <ng-template ngMenuContent>
            @for (entry of entries; track entry) {
              <div eamxMenuItem [value]="entry">{{ entry }}</div>
            }
          </ng-template>
        </eamx-menu>
      </demo-section>

      <demo-section id="disabled-usage" title="Disabled Trigger">
        <button
          eamx-button
          eamxMenuTriggerDisabled
          variant="outline"
          [eamxMenuTrigger]="disabledMenu"
        >
          Disabled
        </button>

        <eamx-menu #disabledMenu="ngMenu">
          <div eamxMenuItem value="never">Never shown</div>
        </eamx-menu>
      </demo-section>
    </demo-container>
  `,
})
export class MenuDocs {
  protected readonly selected = signal<string | null>(null);
  protected readonly entries = ['Alpha', 'Beta', 'Gamma', 'Delta'];
}
