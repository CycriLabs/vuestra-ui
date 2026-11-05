import { NotebookDto } from '@vuestra/notes/api';
import { notebookTree, visibleNodes } from './notebook-tree';

function notebook(
  id: string,
  parentId: string | null = null,
  orderIndex = 0
): NotebookDto {
  return { id, name: id, parentId, orderIndex } as NotebookDto;
}

function ids(nodes: { notebook: NotebookDto; depth: number }[]) {
  return nodes.map(n => `${'-'.repeat(n.depth)}${n.notebook.id}`);
}

describe('notebookTree', () => {
  it('should flatten notebooks depth-first in order', () => {
    const tree = notebookTree([
      notebook('b', null, 1),
      notebook('a2', 'a', 1),
      notebook('a', null, 0),
      notebook('a1', 'a', 0),
    ]);

    expect(ids(tree)).toEqual(['a', '-a1', '-a2', 'b']);
    expect(tree.map(n => n.hasChildren)).toEqual([true, false, false, false]);
  });

  it('should order siblings with the same index by name', () => {
    expect(ids(notebookTree([notebook('b'), notebook('a')]))).toEqual([
      'a',
      'b',
    ]);
  });

  it('should show notebooks with a missing parent at the top level', () => {
    expect(ids(notebookTree([notebook('orphan', 'gone')]))).toEqual(['orphan']);
  });
});

describe('visibleNodes', () => {
  const tree = notebookTree([
    notebook('a'),
    notebook('a1', 'a'),
    notebook('a11', 'a1'),
  ]);

  it('should hide the children of collapsed notebooks', () => {
    expect(ids(visibleNodes(tree, new Set()))).toEqual(['a']);
  });

  it('should hide grandchildren when a parent is collapsed', () => {
    expect(ids(visibleNodes(tree, new Set(['a'])))).toEqual(['a', '-a1']);
    expect(ids(visibleNodes(tree, new Set(['a1'])))).toEqual(['a']);
  });

  it('should show all nodes when everything is expanded', () => {
    expect(ids(visibleNodes(tree, new Set(['a', 'a1'])))).toEqual([
      'a',
      '-a1',
      '--a11',
    ]);
  });
});
