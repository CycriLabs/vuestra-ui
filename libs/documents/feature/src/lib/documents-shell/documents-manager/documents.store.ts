import {
  computed,
  effect,
  inject,
  Injectable,
  signal,
  untracked,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { TableState } from '@vuestra/components/table';
import { injectQuery } from '@vuestra/core/http';
import { DocumentDto } from '@vuestra/documents/api';
import { DocumentsRepository } from '@vuestra/documents/data-access';
import { debounceTime, skip } from 'rxjs';
import {
  documentsFilter,
  documentsParams,
  DocumentsSortField,
  SORT_FIELDS,
} from '../../model/documents-params';

const SEARCH_DEBOUNCE = 300;

/**
 * The documents list: the documents matching the query parameters, the
 * selection for bulk actions and the document shown in the details.
 */
@Injectable()
export class DocumentsStore {
  private readonly repository = inject(DocumentsRepository);
  readonly params = documentsParams();

  /** What is typed into the search field; applied debounced. */
  readonly searchInput = signal(this.params.search() ?? '');

  readonly filter = computed(() => documentsFilter(this.params.criteria()));
  readonly documentsQuery = injectQuery(() =>
    this.repository.documents(this.filter())
  );
  readonly documents = computed(() => this.documentsQuery.data()?.data ?? []);
  readonly totalCount = computed(
    () => this.documentsQuery.data()?.meta.totalCount ?? 0
  );

  private readonly foldersQuery = injectQuery(() => this.repository.folders());
  readonly folders = computed(() => this.foldersQuery.data()?.data ?? []);
  readonly folder = computed(() => {
    const id = this.params.folder();
    return this.folders().find(folder => folder.id === id) ?? null;
  });

  private readonly tagsQuery = injectQuery(() => this.repository.tags());
  readonly tags = computed(() => this.tagsQuery.data()?.data ?? []);

  /** The criteria except sort and page, i.e. which documents are listed. */
  private readonly scope = computed(() => {
    const { view, folder, tag, search, type, kind } = this.params.criteria();
    return [view, folder, tag, search, type, kind].join('|');
  });

  /** Selected documents; kept across pages, cleared by other criteria. */
  readonly selected = signal<DocumentDto[]>([]);

  private readonly selectedId = this.params.document;
  private readonly selectedQuery = injectQuery(() => ({
    ...this.repository.document(this.selectedId() ?? ''),
    enabled: !!this.selectedId(),
  }));
  /** The document shown in the details. */
  readonly selectedDocument = computed(() => {
    const id = this.selectedId();
    if (!id) {
      return null;
    }
    return (
      this.documents().find(document => document.id === id) ??
      this.selectedQuery.data() ??
      null
    );
  });

  constructor() {
    toObservable(this.searchInput)
      .pipe(skip(1), debounceTime(SEARCH_DEBOUNCE))
      .subscribe(search => this.params.setSearch(search.trim()));

    // other documents start with an empty selection; paging keeps it
    effect(() => {
      this.scope();
      untracked(() => this.selected.set([]));
    });
  }

  open(document: DocumentDto) {
    this.selectedId.set(document.id);
  }

  close() {
    this.selectedId.set(null);
  }

  isSelected(document: DocumentDto) {
    return this.selected().some(candidate => candidate.id === document.id);
  }

  toggle(document: DocumentDto, checked: boolean) {
    this.selected.update(selected => {
      const others = selected.filter(candidate => candidate.id !== document.id);
      return checked ? [...others, document] : others;
    });
  }

  clearSelection() {
    this.selected.set([]);
  }

  setTableState(state: TableState) {
    this.params.setPage(state.pageIndex, state.pageSize);
    const field = state.sort?.columnId as DocumentsSortField | undefined;
    this.params.setSort(
      field && SORT_FIELDS.includes(field)
        ? { field, direction: state.sort?.direction ?? 'asc' }
        : null
    );
  }

  clearFilters() {
    this.searchInput.set('');
    this.params.clearFilters();
  }

  reload() {
    return this.repository.invalidate();
  }
}
