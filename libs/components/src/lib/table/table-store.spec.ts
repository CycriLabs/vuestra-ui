import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of, Subject } from 'rxjs';
import { multiSelectFilter } from '../filter-bar/filter-definitions';
import {
  LocalTableSettingsStorage,
  TABLE_SETTINGS_USER,
  TableColumnSettings,
  TableSettingsStorage,
} from '../table-settings';
import { TableColumn, templateColumn } from './column';
import { tableState, TableStoreConfig } from './table-store';

interface Issue {
  key: string;
}

const COLUMNS: TableColumn<Issue>[] = [
  templateColumn('key', 'Key', { required: true }),
  templateColumn('title', 'Title', { sortable: true }),
  templateColumn('state', 'State'),
  templateColumn('created', 'Created', { sortable: true, hidden: true }),
  templateColumn('actions', 'Actions', { required: true }),
];

const ids = (columns: readonly TableColumn<Issue>[]) =>
  columns.map(column => column.id);

class FakeStorage extends TableSettingsStorage {
  readonly saved: [string, TableColumnSettings | null][] = [];
  loaded: Observable<TableColumnSettings | null> = of(null);

  load() {
    return this.loaded;
  }

  save(tableId: string, settings: TableColumnSettings | null) {
    this.saved.push([tableId, settings]);
    return of(undefined);
  }
}

let config: Partial<TableStoreConfig<Issue, never>> = {};

@Component({ template: '' })
class Page {
  readonly table = tableState({
    id: 'issues',
    columns: COLUMNS,
    filters: {
      type: multiSelectFilter({ label: 'type', options: () => [] }),
    },
    ...config,
  });
}

describe('tableState', () => {
  let storage: FakeStorage;

  async function create(
    url = '/page',
    pageConfig: Partial<TableStoreConfig<Issue, never>> = {}
  ) {
    config = pageConfig;
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'page', component: Page }]),
        { provide: TableSettingsStorage, useValue: storage },
      ],
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, Page);
    return { harness, table: page.table, router: TestBed.inject(Router) };
  }

  beforeEach(() => (storage = new FakeStorage()));

  it('shows the columns that are not hidden, the chosen ones in place of the first', async () => {
    const { table } = await create();

    expect(ids(table.columns())).toEqual(['key', 'title', 'state', 'actions']);
    expect(
      table.columnChoices().map(({ column, visible }) => [column.id, visible])
    ).toEqual([
      ['title', true],
      ['state', true],
      ['created', false],
    ]);
    expect(table.customized()).toBe(false);
  });

  it('shows, hides and moves columns and keeps the choice', async () => {
    const { table } = await create();

    table.toggleColumn('created');
    table.toggleColumn('title');
    table.moveColumn(2, 0);

    expect(ids(table.columns())).toEqual([
      'key',
      'created',
      'state',
      'actions',
    ]);
    expect(storage.saved.at(-1)).toEqual([
      'issues',
      { order: ['created', 'title', 'state'], visible: ['state', 'created'] },
    ]);
    expect(table.customized()).toBe(true);

    table.resetColumns();
    expect(ids(table.columns())).toEqual(['key', 'title', 'state', 'actions']);
    expect(storage.saved.at(-1)).toEqual(['issues', null]);
  });

  it('applies the kept choice, without unknown and with new columns', async () => {
    storage.loaded = of({
      order: ['state', 'removed', 'title'],
      visible: ['state', 'removed'],
    });

    const { table } = await create();

    expect(table.columnChoices().map(choice => choice.column.id)).toEqual([
      'state',
      'title',
      'created',
    ]);
    expect(ids(table.columns())).toEqual(['key', 'state', 'actions']);
  });

  it('keeps a choice made while the kept one is loaded', async () => {
    const loaded = new Subject<TableColumnSettings | null>();
    storage.loaded = loaded;
    const { table } = await create();

    table.toggleColumn('state');
    loaded.next({ order: ['title', 'state', 'created'], visible: ['created'] });

    expect(ids(table.columns())).toEqual(['key', 'title', 'actions']);
  });

  it('reads page and sort from the query parameters', async () => {
    const { table } = await create('/page?page=3&pageSize=50&sort=title,desc');

    expect(table.state()).toEqual({
      pageIndex: 3,
      pageSize: 50,
      sort: { columnId: 'title', direction: 'desc' },
    });
  });

  it('gives the defaults for invalid parameters', async () => {
    const sort = { columnId: 'created', direction: 'desc' } as const;
    const { table } = await create('/page?page=-1&sort=state,asc', { sort });

    expect(table.state()).toEqual({ pageIndex: 1, pageSize: 25, sort });
  });

  it('keeps page and sort in the URL, but not their defaults', async () => {
    const onChange = vi.fn();
    const sort = { columnId: 'created', direction: 'desc' } as const;
    const { harness, table, router } = await create('/page', {
      sort,
      onChange,
    });

    table.setState({ pageIndex: 2, pageSize: 25, sort: null });
    await harness.fixture.whenStable();
    expect(router.url).toBe('/page?page=2&sort=none');
    expect(table.state().sort).toBeNull();

    table.setState({ pageIndex: 1, pageSize: 25, sort });
    await harness.fixture.whenStable();
    expect(router.url).toBe('/page');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('shows the first page after a change of the filters', async () => {
    const onChange = vi.fn();
    const { harness, table, router } = await create('/page?page=4', {
      onChange,
    });

    table.filters.set({ type: ['BUG'] });
    await harness.fixture.whenStable();

    expect(router.url).toBe('/page?type=BUG');
    expect(table.state().pageIndex).toBe(1);
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});

describe('LocalTableSettingsStorage', () => {
  let user = '';

  function create() {
    TestBed.configureTestingModule({
      providers: [{ provide: TABLE_SETTINGS_USER, useValue: () => user }],
    });
    return TestBed.runInInjectionContext(() => new LocalTableSettingsStorage());
  }

  afterEach(() => localStorage.clear());

  it('keeps the settings per user and table', () => {
    const storage = create();
    const settings = { order: ['title'], visible: ['title'] };
    let loaded: TableColumnSettings | null = null;

    user = 'alice';
    storage.save('issues', settings).subscribe();
    storage.load('issues').subscribe(value => (loaded = value));
    expect(loaded).toEqual(settings);
    expect(localStorage.getItem('vx-table.alice.issues')).not.toBeNull();

    user = 'bob';
    storage.load('issues').subscribe(value => (loaded = value));
    expect(loaded).toBeNull();
  });

  it('ignores values of another shape', () => {
    const storage = create();
    localStorage.setItem('vx-table.issues', '{"order":"title"}');
    let loaded: TableColumnSettings | null | undefined;

    storage.load('issues').subscribe(value => (loaded = value));

    expect(loaded).toBeNull();
  });
});
