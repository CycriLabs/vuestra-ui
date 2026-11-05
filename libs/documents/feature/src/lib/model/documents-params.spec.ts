import { AttachmentStatus } from '@vuestra/attachments/api';
import {
  DEFAULT_SORT,
  DocumentsCriteria,
  documentsFilter,
  parseSort,
  UNCLASSIFIED,
  UNFILED,
} from './documents-params';

describe('documents params', () => {
  const criteria: DocumentsCriteria = {
    view: 'all',
    folder: null,
    tag: null,
    search: null,
    type: null,
    kind: null,
    sort: DEFAULT_SORT,
    page: 1,
    pageSize: 25,
  };

  it('requests the first page newest first by default', () => {
    expect(documentsFilter(criteria)).toEqual({
      $top: 25,
      $skip: 0,
      $sort: ['created,desc'],
      status: undefined,
      folderId: undefined,
      unfiled: undefined,
      tag: undefined,
      search: undefined,
      documentType: undefined,
      unclassified: undefined,
      fileType: undefined,
    });
  });

  it('maps views, folders and filters to the request', () => {
    expect(
      documentsFilter({
        ...criteria,
        view: 'trash',
        folder: 'f1',
        tag: 'tax',
        search: 'lease',
        type: 'CONTRACT',
        kind: 'image',
        page: 3,
        pageSize: 10,
      })
    ).toEqual({
      $top: 10,
      $skip: 20,
      $sort: ['created,desc'],
      status: AttachmentStatus.DELETED,
      folderId: 'f1',
      unfiled: undefined,
      tag: 'tax',
      search: 'lease',
      documentType: 'CONTRACT',
      unclassified: undefined,
      fileType: 'image/',
    });
  });

  it('requests unfiled documents', () => {
    expect(documentsFilter({ ...criteria, folder: UNFILED })).toMatchObject({
      folderId: undefined,
      unfiled: true,
    });
  });

  it('requests documents without type', () => {
    expect(documentsFilter({ ...criteria, type: UNCLASSIFIED })).toMatchObject({
      documentType: undefined,
      unclassified: true,
    });
  });

  it('sorts recent documents by their last change', () => {
    expect(
      documentsFilter({
        ...criteria,
        view: 'recent',
        sort: { field: 'size', direction: 'asc' },
      }).$sort
    ).toEqual(['updated,desc']);
  });

  it('parses only known sort fields and directions', () => {
    expect(parseSort('displayName,asc')).toEqual({
      field: 'displayName',
      direction: 'asc',
    });
    expect(parseSort('creator,asc')).toBeNull();
    expect(parseSort('size,up')).toBeNull();
    expect(parseSort(null)).toBeNull();
  });
});
