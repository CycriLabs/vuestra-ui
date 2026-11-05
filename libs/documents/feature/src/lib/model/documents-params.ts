import { computed } from '@angular/core';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { SortParameter } from '@vuestra/backend/api';
import {
  DOCUMENT_TYPES,
  DocumentsFilterParamDto,
  DocumentType,
} from '@vuestra/documents/api';
import { linkedQueryParam } from '@vuestra/utilities/inject';
import { FILE_KINDS, FileKind } from './document-meta';

/** Predefined selections of documents, offered in the sidebar. */
export type DocumentsView =
  | 'all'
  | 'recent'
  | 'drafts'
  | 'published'
  | 'archived'
  | 'restored'
  | 'trash';

export const DOCUMENTS_VIEWS: readonly DocumentsView[] = [
  'recent',
  'all',
  'drafts',
  'published',
  'archived',
  'restored',
  'trash',
];

const VIEW_STATUS: Partial<Record<DocumentsView, AttachmentStatus>> = {
  drafts: AttachmentStatus.DRAFT,
  published: AttachmentStatus.PUBLISHED,
  archived: AttachmentStatus.ARCHIVED,
  restored: AttachmentStatus.RECOVERED,
  trash: AttachmentStatus.DELETED,
};

export type DocumentsDisplay = 'list' | 'grid';

/** Fields the documents can be sorted by. */
export const SORT_FIELDS = [
  'displayName',
  'created',
  'updated',
  'size',
  'fileType',
  'documentType',
  'status',
] as const;
export type DocumentsSortField = (typeof SORT_FIELDS)[number];

export interface DocumentsSort {
  field: DocumentsSortField;
  direction: 'asc' | 'desc';
}

export const DEFAULT_SORT: DocumentsSort = {
  field: 'created',
  direction: 'desc',
};
const RECENT_SORT: DocumentsSort = { field: 'updated', direction: 'desc' };

/** Value of the folder parameter for documents without folder. */
export const UNFILED = 'unfiled';

/** Value of the type parameter for documents without type. */
export const UNCLASSIFIED = 'unclassified';

/** A document type or {@link UNCLASSIFIED}. */
export type DocumentTypeFilter = DocumentType | typeof UNCLASSIFIED;

export const DEFAULT_PAGE_SIZE = 25;

/** Query parameters of the documents area. */
export const DOCUMENTS_PARAMS = {
  view: 'view',
  folder: 'folder',
  tag: 'tag',
  search: 'search',
  type: 'type',
  kind: 'kind',
  sort: 'sort',
  display: 'display',
  page: 'page',
  pageSize: 'pageSize',
  document: 'document',
} as const;

/** The selection of the documents list. */
export interface DocumentsCriteria {
  view: DocumentsView;
  /** Folder ID, {@link UNFILED} or `null` for all folders. */
  folder: string | null;
  tag: string | null;
  search: string | null;
  /** Document type, {@link UNCLASSIFIED} or `null` for all types. */
  type: DocumentTypeFilter | null;
  kind: FileKind | null;
  sort: DocumentsSort;
  page: number;
  pageSize: number;
}

/** The request for the documents matching the criteria. */
export function documentsFilter(
  criteria: DocumentsCriteria
): DocumentsFilterParamDto {
  const sort = criteria.view === 'recent' ? RECENT_SORT : criteria.sort;
  const folder = criteria.folder;
  const type = criteria.type;
  return {
    $top: criteria.pageSize,
    $skip: (criteria.page - 1) * criteria.pageSize,
    $sort: [`${sort.field},${sort.direction}` as SortParameter],
    status: VIEW_STATUS[criteria.view],
    folderId: folder && folder !== UNFILED ? folder : undefined,
    unfiled: folder === UNFILED ? true : undefined,
    tag: criteria.tag ?? undefined,
    search: criteria.search ?? undefined,
    documentType: type && type !== UNCLASSIFIED ? type : undefined,
    unclassified: type === UNCLASSIFIED ? true : undefined,
    fileType: criteria.kind ? FILE_KINDS[criteria.kind] : undefined,
  };
}

export function parseSort(value: string | null): DocumentsSort | null {
  const [field, direction] = (value ?? '').split(',');
  if (
    !SORT_FIELDS.includes(field as DocumentsSortField) ||
    (direction !== 'asc' && direction !== 'desc')
  ) {
    return null;
  }
  return { field: field as DocumentsSortField, direction };
}

function oneOf<T extends string>(values: readonly T[]) {
  return (value: string | null): T | null =>
    values.find(candidate => candidate === value) ?? null;
}

/**
 * The state of the documents area, kept in the query parameters so that it
 * survives reloads and can be linked. Defaults are left out of the URL.
 * Call in an injection context.
 */
export function documentsParams() {
  // set(null) removes a parameter, but leaves null in the signal; the
  // defaults are therefore applied by the computed signals below
  const viewParam = linkedQueryParam<DocumentsView | null>(
    DOCUMENTS_PARAMS.view,
    { parse: oneOf(DOCUMENTS_VIEWS) }
  );
  const folder = linkedQueryParam<string | null>(DOCUMENTS_PARAMS.folder);
  const tag = linkedQueryParam<string | null>(DOCUMENTS_PARAMS.tag);
  const search = linkedQueryParam<string | null>(DOCUMENTS_PARAMS.search);
  const type = linkedQueryParam<DocumentTypeFilter | null>(
    DOCUMENTS_PARAMS.type,
    { parse: oneOf<DocumentTypeFilter>([...DOCUMENT_TYPES, UNCLASSIFIED]) }
  );
  const kind = linkedQueryParam<FileKind | null>(DOCUMENTS_PARAMS.kind, {
    parse: oneOf(Object.keys(FILE_KINDS) as FileKind[]),
  });
  const sortParam = linkedQueryParam<DocumentsSort | null>(
    DOCUMENTS_PARAMS.sort,
    {
      parse: parseSort,
      stringify: (value: DocumentsSort | null) =>
        value ? `${value.field},${value.direction}` : null,
    }
  );
  const displayParam = linkedQueryParam<DocumentsDisplay | null>(
    DOCUMENTS_PARAMS.display,
    { parse: value => (value === 'grid' ? 'grid' : null) }
  );
  const pageParam = linkedQueryParam<number | null>(DOCUMENTS_PARAMS.page, {
    parse: value => Number(value) || null,
  });
  const pageSizeParam = linkedQueryParam<number | null>(
    DOCUMENTS_PARAMS.pageSize,
    { parse: value => Number(value) || null }
  );
  const document = linkedQueryParam<string | null>(DOCUMENTS_PARAMS.document);

  const view = computed<DocumentsView>(() => viewParam() ?? 'all');
  const sort = computed(() => sortParam() ?? DEFAULT_SORT);
  const display = computed<DocumentsDisplay>(() => displayParam() ?? 'list');
  const page = computed(() => Math.max(1, pageParam() ?? 1));
  const pageSize = computed(() => pageSizeParam() ?? DEFAULT_PAGE_SIZE);

  const criteria = computed<DocumentsCriteria>(() => ({
    view: view(),
    folder: folder() || null,
    tag: tag() || null,
    search: search() || null,
    type: type(),
    kind: kind(),
    sort: sort(),
    page: page(),
    pageSize: pageSize(),
  }));

  const hasFilters = computed(
    () => !!search() || !!type() || !!kind() || !!tag()
  );

  /** Changing a filter shows its first page. */
  function setFilter<T>(
    param: { set: (value: T | null) => void },
    value: T | null
  ) {
    param.set(value || null);
    pageParam.set(null);
  }

  return {
    view,
    folder,
    tag,
    search,
    type,
    kind,
    sort,
    display,
    page,
    pageSize,
    document,
    criteria,
    hasFilters,
    setSearch: (value: string | null) => setFilter(search, value),
    setType: (value: DocumentTypeFilter | null) => setFilter(type, value),
    setKind: (value: FileKind | null) => setFilter(kind, value),
    setTag: (value: string | null) => setFilter(tag, value),
    setSort: (value: DocumentsSort | null) =>
      sortParam.set(
        !value ||
          (value.field === DEFAULT_SORT.field &&
            value.direction === DEFAULT_SORT.direction)
          ? null
          : value
      ),
    setDisplay: (value: DocumentsDisplay) =>
      displayParam.set(value === 'list' ? null : value),
    setPage: (index: number, size: number) => {
      pageParam.set(index > 1 ? index : null);
      pageSizeParam.set(size !== DEFAULT_PAGE_SIZE ? size : null);
    },
    clearFilters: () => {
      search.set(null);
      type.set(null);
      kind.set(null);
      tag.set(null);
      pageParam.set(null);
    },
  };
}

export type DocumentsParams = ReturnType<typeof documentsParams>;
