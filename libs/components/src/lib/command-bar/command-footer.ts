import { booleanAttribute, Component, input } from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { KbdComponent } from '../kbd';
import { COMMAND_HELP_PREFIX } from './command-help';

/** The keys of the command bar, shown below the results. */
@Component({
  selector: 'vx-command-footer',
  imports: [KbdComponent, TranslocoPipe],
  template: `
    <span class="flex items-center gap-1">
      <vx-kbd size="xs">↵</vx-kbd>{{ 'commandBar.select' | transloco }}
    </span>
    <span class="flex items-center gap-1">
      <vx-kbd size="xs">↑</vx-kbd><vx-kbd size="xs">↓</vx-kbd>
      {{ 'commandBar.navigate' | transloco }}
    </span>
    <span class="flex items-center gap-1">
      <vx-kbd size="xs">Esc</vx-kbd>{{ 'commandBar.close' | transloco }}
    </span>
    @if (inMode()) {
      <span class="flex items-center gap-1" data-test="leave-hint">
        <vx-kbd size="xs">⌫</vx-kbd>{{ 'commandBar.leaveMode' | transloco }}
      </span>
    } @else if (hasHelp()) {
      <span class="flex items-center gap-1" data-test="help-hint">
        <vx-kbd size="xs">{{ helpPrefix }}</vx-kbd>
        {{ 'commandBar.help.hint' | transloco }}
      </span>
    }
  `,
  host: {
    'aria-hidden': 'true',
    class:
      'text-muted-foreground flex flex-wrap items-center gap-4 border-t px-3 py-2 text-xs',
  },
})
export class CommandFooter {
  /** Whether a mode is active, which Backspace leaves. */
  readonly inMode = input(false, { transform: booleanAttribute });
  /** Whether `?` lists modes. */
  readonly hasHelp = input(false, { transform: booleanAttribute });

  protected readonly helpPrefix = COMMAND_HELP_PREFIX;
}
