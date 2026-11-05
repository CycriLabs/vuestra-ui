import { DocumentFolderDto } from '@vuestra/documents/api';
import {
  folderOptions,
  folderPath,
  folderTree,
  folderWithDescendants,
  visibleFolders,
} from './folder-tree';

function folder(id: string, name: string, parentId: string | null = null) {
  return { id, name, parentId, documentCount: 0 } as DocumentFolderDto;
}

describe('folder tree', () => {
  const folders = [
    folder('tax', 'Tax', 'finances'),
    folder('finances', 'Finances'),
    folder('2026', '2026', 'tax'),
    folder('contracts', 'Contracts'),
    folder('orphan', 'Orphan', 'missing'),
  ];

  it('flattens folders depth-first, siblings by name', () => {
    expect(
      folderTree(folders).map(node => [
        node.folder.id,
        node.depth,
        node.hasChildren,
      ])
    ).toEqual([
      ['contracts', 0, false],
      ['finances', 0, true],
      ['tax', 1, true],
      ['2026', 2, false],
      ['orphan', 0, false],
    ]);
  });

  it('shows only folders whose ancestors are expanded', () => {
    const nodes = folderTree(folders);

    expect(
      visibleFolders(nodes, new Set(['finances'])).map(node => node.folder.id)
    ).toEqual(['contracts', 'finances', 'tax', 'orphan']);
  });

  it('offers the folders in tree order, labeled with their path', () => {
    expect(folderOptions(folders, new Set(['contracts']))).toEqual([
      { value: 'finances', label: 'Finances' },
      { value: 'tax', label: 'Finances / Tax' },
      { value: '2026', label: 'Finances / Tax / 2026' },
      { value: 'orphan', label: 'Orphan' },
    ]);
  });

  it('builds the path of a folder', () => {
    const byId = new Map(folders.map(f => [f.id, f]));

    expect(folderPath(folders[2], byId)).toBe('Finances / Tax / 2026');
  });

  it('collects a folder and its descendants', () => {
    expect(folderWithDescendants('finances', folders)).toEqual(
      new Set(['finances', 'tax', '2026'])
    );
  });

  it('stops at cycles', () => {
    const cyclic = [folder('a', 'A', 'b'), folder('b', 'B', 'a')];
    const byId = new Map(cyclic.map(f => [f.id, f]));

    expect(folderPath(cyclic[0], byId)).toBe('B / A');
  });
});
