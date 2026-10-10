import { Component, computed, inject } from '@angular/core';
import { Icon } from '@eam-js/components/icon';
import { Tooltip } from '@eam-js/components/tooltip';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { NoteEditorStore } from '../note-editor-store';

const ICONS = {
  saved: 'cloud_done',
  dirty: 'edit',
  saving: 'sync',
  error: 'cloud_off',
};

@Component({
  selector: 'save-status',
  imports: [TranslocoDirective, Icon, Tooltip],
  template: `
    <span
      *transloco="let t; prefix: 'notesApp.editor'"
      class="text-on-muted flex items-center gap-1 text-xs"
      role="status"
      [class.text-error]="store.saveState() === 'error'"
      [eamxTooltip]="t('save-' + store.saveState())"
    >
      <eamx-icon
        size="s"
        [class.animate-spin]="store.saveState() === 'saving'"
        >{{ icon() }}</eamx-icon
      >
      <span class="hidden md:inline">{{ t('save-' + store.saveState()) }}</span>
    </span>
  `,
})
export class SaveStatus {
  protected readonly store = inject(NoteEditorStore);
  protected readonly icon = computed(() => ICONS[this.store.saveState()]);
}
