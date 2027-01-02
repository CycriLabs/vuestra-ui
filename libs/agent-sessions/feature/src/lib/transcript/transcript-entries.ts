import { Component, computed, input } from '@angular/core';
import { TranscriptEntry } from '../model/transcript';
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

/**
 * The entries of a transcript. A long one has thousands of them, so they are
 * rendered in blocks once the user scrolls near them.
 */
@Component({
  selector: 'transcript-entries',
  imports: [TranscriptEntryView],
  template: `
    <!-- other entries start with placeholders again: updating all blocks that
         were rendered so far would block the page -->
    @for (block of blocks(); track block) {
      @defer (on viewport({ scrollMargin: '800px' })) {
        <!-- the browser skips the layout of blocks outside of the viewport -->
        <div
          class="flex flex-col gap-2 [content-visibility:auto]"
          [style.contain-intrinsic-height]="'auto ' + block.height"
        >
          @for (entry of block.entries; track entry) {
            <transcript-entry-view [entry]="entry" />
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
  readonly entries = input.required<TranscriptEntry[]>();

  protected readonly blocks = computed(() => {
    const entries = this.entries();
    return Array.from(
      { length: Math.ceil(entries.length / BLOCK_SIZE) },
      (_, index) => {
        const block = entries.slice(
          index * BLOCK_SIZE,
          (index + 1) * BLOCK_SIZE
        );
        const height = block.reduce((sum, { kind }) => sum + HEIGHTS[kind], 0);
        return { entries: block, height: `calc(var(--spacing) * ${height})` };
      }
    );
  });
}
