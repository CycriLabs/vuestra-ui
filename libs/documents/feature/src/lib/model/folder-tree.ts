import { DocumentFolderDto } from '@vuestra/documents/api';

export interface FolderNode {
  folder: DocumentFolderDto;
  depth: number;
  hasChildren: boolean;
}

/**
 * Flattens folders depth-first, siblings ordered by name. Folders with a
 * missing parent are shown at the top level.
 */
export function folderTree(folders: DocumentFolderDto[]): FolderNode[] {
  const ids = new Set(folders.map(f => f.id));
  const children = new Map<string | null, DocumentFolderDto[]>();
  for (const folder of folders) {
    const parent =
      folder.parentId && ids.has(folder.parentId) ? folder.parentId : null;
    children.set(parent, [...(children.get(parent) ?? []), folder]);
  }
  const result: FolderNode[] = [];
  const walk = (parent: string | null, depth: number) => {
    const list = [...(children.get(parent) ?? [])].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    for (const folder of list) {
      result.push({ folder, depth, hasChildren: children.has(folder.id) });
      walk(folder.id, depth + 1);
    }
  };
  walk(null, 0);
  return result;
}

/** The nodes whose ancestors are all expanded. */
export function visibleFolders(
  nodes: FolderNode[],
  expanded: ReadonlySet<string>
): FolderNode[] {
  const byId = new Map(nodes.map(n => [n.folder.id, n.folder]));
  return nodes.filter(({ folder }) =>
    ancestors(folder, byId).every(ancestor => expanded.has(ancestor.id))
  );
}

/** The path of a folder, e.g. `Finances / Tax / 2026`. */
export function folderPath(
  folder: DocumentFolderDto,
  byId: ReadonlyMap<string, DocumentFolderDto>
): string {
  return [...ancestors(folder, byId).reverse(), folder]
    .map(f => f.name)
    .join(' / ');
}

/**
 * The IDs of the folder and all its descendants; a folder can't be moved
 * into one of them.
 */
export function folderWithDescendants(
  id: string,
  folders: DocumentFolderDto[]
): Set<string> {
  const result = new Set([id]);
  let added = true;
  while (added) {
    added = false;
    for (const folder of folders) {
      if (
        folder.parentId &&
        result.has(folder.parentId) &&
        !result.has(folder.id)
      ) {
        result.add(folder.id);
        added = true;
      }
    }
  }
  return result;
}

/** Parent first, the root last; stops at cycles. */
function ancestors(
  folder: DocumentFolderDto,
  byId: ReadonlyMap<string, DocumentFolderDto>
): DocumentFolderDto[] {
  const result: DocumentFolderDto[] = [];
  const seen = new Set([folder.id]);
  let parent = folder.parentId ? byId.get(folder.parentId) : undefined;
  while (parent && !seen.has(parent.id)) {
    result.push(parent);
    seen.add(parent.id);
    parent = parent.parentId ? byId.get(parent.parentId) : undefined;
  }
  return result;
}

export interface FolderOption {
  value: string;
  label: string;
}

/**
 * The folders as select options in tree order, labeled with their path;
 * `exclude` leaves folders out, e.g. the ones a folder can't be moved into.
 */
export function folderOptions(
  folders: DocumentFolderDto[],
  exclude: ReadonlySet<string> = new Set()
): FolderOption[] {
  const byId = new Map(folders.map(folder => [folder.id, folder]));
  return folderTree(folders)
    .filter(node => !exclude.has(node.folder.id))
    .map(node => ({
      value: node.folder.id,
      label: folderPath(node.folder, byId),
    }));
}
