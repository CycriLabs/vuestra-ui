import { Component } from '@angular/core';
import { DialogImports } from '@eam-js/components/dialog';
import { KbdComponent } from '@eam-js/components/kbd';
import { TranslocoDirective } from '@eam-js/core/i18n';

interface Shortcut {
  keys: string[];
  key: string;
}

const GROUPS: { key: string; shortcuts: Shortcut[] }[] = [
  {
    key: 'shortcuts.navigate',
    shortcuts: [
      { keys: ['/'], key: 'shortcuts.search' },
      { keys: ['Ctrl', 'Shift', 'F'], key: 'shortcuts.search' },
      { keys: ['G'], key: 'shortcuts.home' },
      { keys: ['Alt', 'H'], key: 'shortcuts.home' },
      { keys: ['Ctrl', '\\'], key: 'shortcuts.sidebar' },
      { keys: ['↑', '↓', 'Enter'], key: 'shortcuts.list' },
      { keys: ['J', 'K'], key: 'shortcuts.list' },
      { keys: ['?'], key: 'shortcuts.help' },
    ],
  },
  {
    key: 'shortcuts.create',
    shortcuts: [
      { keys: ['N'], key: 'shortcuts.new-page' },
      { keys: ['Alt', 'N'], key: 'shortcuts.new-page' },
      { keys: ['C'], key: 'shortcuts.capture' },
      { keys: ['Alt', 'C'], key: 'shortcuts.capture' },
      { keys: ['Alt', 'S'], key: 'shortcuts.new-scratch' },
      { keys: ['[', '['], key: 'shortcuts.link' },
    ],
  },
  {
    key: 'shortcuts.edit',
    shortcuts: [
      { keys: ['Ctrl', 'S'], key: 'shortcuts.save-version' },
      { keys: ['Ctrl', 'Z'], key: 'shortcuts.undo' },
      { keys: ['Ctrl', 'Shift', 'Z'], key: 'shortcuts.redo' },
      { keys: ['Ctrl', 'Y'], key: 'shortcuts.redo' },
      { keys: ['1…6'], key: 'shortcuts.tools' },
      { keys: ['Esc'], key: 'shortcuts.escape' },
      { keys: ['Ctrl', 'B / I / U'], key: 'shortcuts.format' },
      { keys: ['Ctrl', 'I'], key: 'shortcuts.info' },
    ],
  },
];

@Component({
  selector: 'shortcuts-help',
  imports: [TranslocoDirective, DialogImports, KbdComponent],
  template: `
    <ng-container *transloco="let t; prefix: 'notesApp'">
      <h2 eamx-dialog-title icon="keyboard">{{ t('shortcuts.title') }}</h2>
      <div class="flex flex-col gap-5" eamx-dialog-content>
        @for (group of groups; track group.key) {
          <section class="flex flex-col gap-1.5">
            <h3 class="eamx-text-muted-xs font-medium uppercase">
              {{ t(group.key) }}
            </h3>
            @for (shortcut of group.shortcuts; track $index) {
              <div class="flex items-center gap-3 text-sm">
                <span class="grow">{{ t(shortcut.key) }}</span>
                <span class="flex gap-1">
                  @for (key of shortcut.keys; track $index) {
                    <eamx-kbd size="sm">{{ key }}</eamx-kbd>
                  }
                </span>
              </div>
            }
          </section>
        }
        <p class="eamx-text-muted-xs">{{ t('shortcuts.mac') }}</p>
      </div>
    </ng-container>
  `,
})
export class ShortcutsHelp {
  protected readonly groups = GROUPS;
}
