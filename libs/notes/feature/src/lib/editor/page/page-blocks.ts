import { createId } from '@eam-js/components/ink';
import { PageBlock, PageBody, TextBlock } from '../../model/note-body-format';

/** Width of the coordinate space of ink blocks; they scale to the page. */
export const INK_UNITS = 720;
export const DEFAULT_INK_HEIGHT = 260;

export function textBlock(html = ''): TextBlock {
  return { id: createId(), type: 'text', html };
}

export function inkBlock(): PageBlock {
  return {
    id: createId(),
    type: 'ink',
    height: DEFAULT_INK_HEIGHT,
    strokes: [],
  };
}

export function withBlocks(body: PageBody, blocks: PageBlock[]): PageBody {
  return { ...body, blocks: normalize(blocks) };
}

/** Inserts blocks after the block with `afterId` (or at the end). */
export function insertAfter(
  body: PageBody,
  afterId: string | null,
  ...blocks: PageBlock[]
): PageBody {
  const index = afterId ? body.blocks.findIndex(b => b.id === afterId) : -1;
  const position = index < 0 ? body.blocks.length : index + 1;
  return withBlocks(body, [
    ...body.blocks.slice(0, position),
    ...blocks,
    ...body.blocks.slice(position),
  ]);
}

export function updateBlock<T extends PageBlock>(
  body: PageBody,
  id: string,
  change: Partial<T>
): PageBody {
  return {
    ...body,
    blocks: body.blocks.map(block =>
      block.id === id ? ({ ...block, ...change } as PageBlock) : block
    ),
  };
}

export function removeBlock(body: PageBody, id: string): PageBody {
  return withBlocks(
    body,
    body.blocks.filter(block => block.id !== id)
  );
}

export function moveBlock(body: PageBody, from: number, to: number): PageBody {
  const blocks = body.blocks.slice();
  const [moved] = blocks.splice(from, 1);
  blocks.splice(Math.max(0, Math.min(blocks.length, to)), 0, moved);
  return withBlocks(body, blocks);
}

export function duplicateBlock(body: PageBody, id: string): PageBody {
  const block = body.blocks.find(b => b.id === id);
  if (!block) {
    return body;
  }
  const copy = structuredClone(block);
  copy.id = createId();
  return insertAfter(body, id, copy);
}

/**
 * Keeps the block list tidy: adjacent text blocks are merged (e.g. after the
 * drawing between them was removed) and a page always has at least one block.
 */
export function normalize(blocks: PageBlock[]): PageBlock[] {
  const result: PageBlock[] = [];
  for (const block of blocks) {
    const previous = result[result.length - 1];
    if (block.type === 'text' && previous?.type === 'text') {
      result[result.length - 1] = {
        ...previous,
        html: joinHtml(previous.html, block.html),
      };
    } else {
      result.push(block);
    }
  }
  return result.length ? result : [textBlock()];
}

function joinHtml(a: string, b: string): string {
  if (!a) {
    return b;
  }
  if (!b) {
    return a;
  }
  return a + b;
}
