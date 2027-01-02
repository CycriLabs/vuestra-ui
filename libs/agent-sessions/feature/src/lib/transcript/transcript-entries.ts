import { Component, computed, input } from '@angular/core';
import { TranscriptEntry } from '../model/transcript';
import { ShownEntry } from '../model/transcript-filter';
import { Reveal } from './reveal';
import { TranscriptEntryView } from './transcript-entry-view';

/** Number of entries that are rendered together. */
const BLOCK_SIZE = 10;

/** Usual heights in `--spacing`, so the scrollbar hardly jumps. */
const HEIGHTS: Record<TranscriptEntry['kind'], number> = {
  user: 28,
  automatic: 28,
  agent: 28,
  toolCall: 32,
  toolResult: 10,
  thinking: 10,
  other: 10,
};
/** Usual height of a text of the agent around a message. */
const NEARBY_HEIGHT = 24;

/**
 * The entries of a transcript. A long one has thousands of them, so they are
 * rendered in blocks once the user scrolls near them.
 */
@Component({
  selector: 'transcript-entries',
  imports: [Reveal, TranscriptEntryView],
  template: `
    <!-- other entries start with placeholders again: updating all blocks that
         were rendered so far would block the page -->
    @for (block of blocks(); track block) {
      @defer (
        on viewport({ scrollMargin: '800px' });
        when block === targetBlock()
      ) {
        <!-- the browser skips the layout of blocks outside of the viewport -->
        <div
          class="flex flex-col gap-2 [content-visibility:auto]"
          [style.contain-intrinsic-height]="'auto ' + block.height"
        >
          @for (item of block.entries; track item) {
            <transcript-entry-view
              [item]="item"
              [linked]="linked()"
              [marked]="marked() && item === targetItem()"
              [reveal]="item === targetItem()"
            />
          }
        </div>
      } @placeholder {
        <div [style.height]="block.height"></div>
      }
    }
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class TranscriptEntries {
  readonly entries = input.required<ShownEntry[]>();
  /** Whether the entries have a link to their place in the full transcript. */
  readonly linked = input(false);
  /** Position of the entry to scroll to. */
  readonly target = input<number | null>(null);
  /** Whether the entry to scroll to stands out. */
  readonly marked = input(false);

  protected readonly blocks = computed(() => {
    const entries = this.entries();
    return Array.from(
      { length: Math.ceil(entries.length / BLOCK_SIZE) },
      (_, index) => {
        const block = entries.slice(
          index * BLOCK_SIZE,
          (index + 1) * BLOCK_SIZE
        );
        const height = block.reduce((sum, item) => sum + heightOf(item), 0);
        return { entries: block, height: `calc(var(--spacing) * ${height})` };
      }
    );
  });
  /** The entry to scroll to, or the message with the text at the position. */
  protected readonly targetItem = computed(() => {
    const target = this.target();
    const entries = this.entries();
    return target === null
      ? undefined
      : (entries.find(({ position }) => position === target) ??
          entries.find(({ before, after }) =>
            [before, after].some(text => text?.position === target)
          ));
  });
  /** Is rendered at once, wherever it is. */
  protected readonly targetBlock = computed(() => {
    const item = this.targetItem();
    return item && this.blocks().find(({ entries }) => entries.includes(item));
  });
}

function heightOf({ entry, before, after }: ShownEntry): number {
  const texts = [before, after].filter(text => text).length;
  return HEIGHTS[entry.kind] + texts * NEARBY_HEIGHT;
}
