import { Component, computed, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { Tooltip } from '@vuestra/components/tooltip';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { NoteEditorStore } from '../editor/note-editor-store';
import { noteType } from '../model/note-body';
import { EXPORT_FORMATS, ExportFormat, NoteExporter } from './note-exporter';

const ICONS: Record<ExportFormat, string> = {
  md: 'markdown',
  html: 'html',
  print: 'print',
  txt: 'text_snippet',
  json: 'data_object',
  svg: 'shape_line',
  png: 'image',
  'pdf-annotated': 'picture_as_pdf',
  'pdf-original': 'description',
};

@Component({
  selector: 'note-export-menu',
  imports: [TranslocoDirective, Button, Icon, MenuImports, Tooltip],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp.export'">
      <button
        size="icon-s"
        variant="none"
        vxButton
        [attr.aria-label]="t('title')"
        [vxMenuTrigger]="menu"
        [vxTooltip]="t('title')"
      >
        <vx-icon size="s" [class.animate-pulse]="busy()">ios_share</vx-icon>
      </button>
      <vx-menu #menu="ngMenu">
        <ng-template ngMenuContent>
          @for (format of formats(); track format) {
            <button vxMenuItem [value]="format" (click)="run(format)">
              <vx-icon size="s">{{ icons[format] }}</vx-icon>
              {{ t(format) }}
            </button>
          }
        </ng-template>
      </vx-menu>
    </ng-container>
  `,
})
export class NoteExportMenu {
  private readonly store = inject(NoteEditorStore);
  private readonly exporter = inject(NoteExporter);

  protected readonly icons = ICONS;
  protected readonly busy = signal(false);
  protected readonly formats = computed(() => {
    const note = this.store.note();
    return note ? EXPORT_FORMATS[noteType(note)] : [];
  });

  protected async run(format: ExportFormat) {
    const note = this.store.note();
    if (!note) {
      return;
    }
    this.busy.set(true);
    try {
      await this.store.flush();
      // export what's on screen, including unsaved changes
      const body = this.store.body();
      await this.exporter.export(
        {
          ...note,
          name: this.store.name(),
          tags: this.store.tags(),
          content: this.store.content(),
          body: body ? JSON.stringify(body) : note.body,
        },
        format
      );
    } finally {
      this.busy.set(false);
    }
  }
}
