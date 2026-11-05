import { NotebookDto } from '@vuestra/notes/api';

export const NOTEBOOK_COLORS = [
  '#64748b',
  '#2563eb',
  '#16a34a',
  '#ca8a04',
  '#ea580c',
  '#dc2626',
  '#db2777',
  '#9333ea',
];

export interface NotebookNode {
  notebook: NotebookDto;
  depth: number;
  hasChildren: boolean;
}

/**
 * Flattens notebooks depth-first, siblings ordered by `orderIndex` and
 * name. Notebooks with a missing parent are shown at the top level.
 */
export function notebookTree(notebooks: NotebookDto[]): NotebookNode[] {
  const ids = new Set(notebooks.map(n => n.id));
  const children = new Map<string | null, NotebookDto[]>();
  for (const notebook of notebooks) {
    const parent =
      notebook.parentId && ids.has(notebook.parentId)
        ? notebook.parentId
        : null;
    children.set(parent, [...(children.get(parent) ?? []), notebook]);
  }
  const result: NotebookNode[] = [];
  const walk = (parent: string | null, depth: number) => {
    const list = (children.get(parent) ?? []).sort(
      (a, b) => a.orderIndex - b.orderIndex || a.name.localeCompare(b.name)
    );
    for (const notebook of list) {
      result.push({
        notebook,
        depth,
        hasChildren: children.has(notebook.id),
      });
      walk(notebook.id, depth + 1);
    }
  };
  walk(null, 0);
  return result;
}

/** The nodes whose ancestors are all expanded. */
export function visibleNodes(
  nodes: NotebookNode[],
  expanded: ReadonlySet<string>
): NotebookNode[] {
  const byId = new Map(nodes.map(n => [n.notebook.id, n.notebook]));
  return nodes.filter(({ notebook }) => {
    let parent = notebook.parentId ? byId.get(notebook.parentId) : undefined;
    while (parent) {
      if (!expanded.has(parent.id)) {
        return false;
      }
      parent = parent.parentId ? byId.get(parent.parentId) : undefined;
    }
    return true;
  });
}
