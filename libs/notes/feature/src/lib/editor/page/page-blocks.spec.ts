import { PageBody } from '../../model/note-body-format';
import {
  duplicateBlock,
  inkBlock,
  insertAfter,
  moveBlock,
  normalize,
  removeBlock,
  textBlock,
} from './page-blocks';

function page(...blocks: PageBody['blocks']): PageBody {
  return { version: 1, kind: 'page', blocks };
}

describe('page blocks', () => {
  it('should insert after a block or at the end', () => {
    const a = textBlock('<p>a</p>');
    const ink = inkBlock();
    const body = insertAfter(page(a), a.id, ink);
    expect(body.blocks.map(b => b.type)).toEqual(['text', 'ink']);

    const end = insertAfter(body, null, textBlock('<p>b</p>'));
    expect(end.blocks.map(b => b.type)).toEqual(['text', 'ink', 'text']);
  });

  it('should merge text blocks that become adjacent', () => {
    const ink = inkBlock();
    const body = page(textBlock('<p>a</p>'), ink, textBlock('<p>b</p>'));
    const result = removeBlock(body, ink.id);
    expect(result.blocks).toHaveLength(1);
    expect(result.blocks[0]).toMatchObject({ html: '<p>a</p><p>b</p>' });
  });

  it('should keep at least one block', () => {
    const only = textBlock();
    expect(removeBlock(page(only), only.id).blocks).toHaveLength(1);
    expect(normalize([])).toHaveLength(1);
  });

  it('should move blocks', () => {
    const a = inkBlock();
    const b = textBlock('<p>b</p>');
    const result = moveBlock(page(a, b), 0, 1);
    expect(result.blocks.map(x => x.id)).toEqual([b.id, a.id]);
  });

  it('should duplicate blocks with a new id', () => {
    const ink = inkBlock();
    const result = duplicateBlock(page(ink), ink.id);
    expect(result.blocks).toHaveLength(2);
    expect(result.blocks[1].id).not.toBe(ink.id);
  });
});
