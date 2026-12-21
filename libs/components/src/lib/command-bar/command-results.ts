import { Component, input, output } from '@angular/core';
import { TranslocoPipe } from '@vuestra/core/i18n';
import { Icon } from '../icon';
import { KbdComponent } from '../kbd';
import { CommandHighlight } from './command-highlight';
import { CommandTextPipe } from './command-text';
import { CommandItem } from './models';

export interface CommandEntry {
  item: CommandItem;
  index: number;
}

export interface CommandGroup {
  label: string;
  entries: CommandEntry[];
}

/**
 * Groups the items by `group`, in the order the groups first appear, and
 * numbers them in the order they are shown.
 */
export function groupCommands(items: CommandItem[]): CommandGroup[] {
  const groups = new Map<string, CommandItem[]>();
  for (const item of items) {
    const label = item.group ?? '';
    groups.set(label, [...(groups.get(label) ?? []), item]);
  }
  let index = 0;
  return [...groups].map(([label, groupItems]) => ({
    label,
    entries: groupItems.map(item => ({ item, index: index++ })),
  }));
}

/** The ID of the result at the index, in the list with the ID. */
export function commandOptionId(listId: string, index: number): string {
  return `${listId}-option-${index}`;
}

/**
 * The grouped results of the command bar (listbox). Focus stays in the search
 * field, which controls the list and handles the keys.
 */
@Component({
  selector: 'vx-command-results',
  imports: [
    CommandHighlight,
    CommandTextPipe,
    Icon,
    KbdComponent,
    TranslocoPipe,
  ],
  template: `
    <ul
      role="listbox"
      [attr.aria-label]="'commandBar.results' | transloco"
      [hidden]="!groups().length"
      [id]="listId()"
    >
      @for (group of groups(); track group.label) {
        <li role="presentation">
          @if (group.label) {
            <div
              class="text-muted-foreground px-2 pt-2 pb-1 text-xs font-medium"
              [id]="groupId($index)"
            >
              {{ group.label | vxCommandText }}
            </div>
          }
          <ul
            role="group"
            [attr.aria-labelledby]="group.label ? groupId($index) : null"
          >
            @for (entry of group.entries; track entry.item.id) {
              <!-- focus stays in the search field (aria-activedescendant), which handles the keys -->
              <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
              <li
                class="flex cursor-pointer items-center gap-3 rounded-(--command-bar-item-radius) px-2 py-2 aria-selected:bg-(--command-bar-item-active-background)"
                data-test="command-option"
                role="option"
                [attr.aria-selected]="entry.index === activeIndex()"
                [id]="optionId(entry.index)"
                (click)="picked.emit(entry.item)"
                (mousemove)="activated.emit(entry.index)"
              >
                <vx-icon aria-hidden="true" class="text-muted-foreground">
                  {{ entry.item.icon ?? (entry.item.url ? 'link' : 'bolt') }}
                </vx-icon>
                <span class="flex min-w-0 grow flex-col">
                  <vx-command-highlight
                    class="truncate text-sm"
                    [query]="query()"
                    [text]="entry.item.title | vxCommandText"
                  />
                  @if (entry.item.description) {
                    <span
                      class="text-muted-foreground truncate text-xs"
                      data-test="description"
                    >
                      {{ entry.item.description | vxCommandText }}
                    </span>
                  }
                </span>
                @if (entry.item.shortcut) {
                  <vx-kbd size="xs">{{ entry.item.shortcut }}</vx-kbd>
                }
              </li>
            }
          </ul>
        </li>
      }
    </ul>
  `,
})
export class CommandResults {
  readonly listId = input.required<string>();
  readonly groups = input.required<CommandGroup[]>();
  readonly activeIndex = input.required<number>();
  /** The text the titles are highlighted with. */
  readonly query = input('');

  /** A result was clicked. */
  readonly picked = output<CommandItem>();
  /** The pointer moved over the result with the index. */
  readonly activated = output<number>();

  protected optionId(index: number): string {
    return commandOptionId(this.listId(), index);
  }

  protected groupId(index: number): string {
    return `${this.listId()}-group-${index}`;
  }
}
