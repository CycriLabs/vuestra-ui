import { afterNextRender, Component, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { Icon } from '../icon';
import { KbdComponent } from '../kbd';
import { CommandBarService } from './command-bar.service';
import { COMMAND_BAR_KEY, isApplePlatform } from './keys';

/** Opens the command bar and shows its shortcut, ⌘K or Ctrl+K. */
@Component({
  selector: 'vx-command-bar-button',
  imports: [Icon, KbdComponent, TranslocoPipe],
  template: `
    <button
      aria-haspopup="dialog"
      class="flex h-8 min-w-62 cursor-pointer items-center gap-2 rounded-(--command-bar-button-radius) border border-(--command-bar-button-border) bg-(--command-bar-button-background) px-2 text-sm text-(--command-bar-button-foreground) shadow-(--command-bar-button-shadow)"
      type="button"
      [attr.aria-expanded]="service.isOpen()"
      [attr.aria-keyshortcuts]="keyShortcuts()"
      (click)="service.toggle()"
    >
      <vx-icon aria-hidden="true">search</vx-icon>
      <span class="grow text-start">{{ 'commandBar.search' | transloco }}</span>
      <span aria-hidden="true" class="flex gap-1">
        <vx-kbd size="xs">{{ modifier() }}</vx-kbd>
        <vx-kbd size="xs">{{ key }}</vx-kbd>
      </span>
    </button>
  `,
  host: { class: 'vx-command-bar' },
})
export class CommandBarButton {
  protected readonly service = inject(CommandBarService);
  protected readonly key = COMMAND_BAR_KEY.toUpperCase();
  /** Ctrl until hydrated, the platform is only known in the browser. */
  protected readonly modifier = signal('Ctrl');
  protected readonly keyShortcuts = signal(`Control+${this.key}`);

  constructor() {
    afterNextRender(() => {
      if (isApplePlatform()) {
        this.modifier.set('⌘');
        this.keyShortcuts.set(`Meta+${this.key}`);
      }
    });
  }
}
