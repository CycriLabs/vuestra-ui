import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  dateRangeFilter,
  multiSelectFilter,
  searchFilter,
  selectFilter,
} from './filter-definitions';
import { filterState, FilterStateOptions } from './filter-state';

const definitions = {
  search: searchFilter({ label: 'search' }),
  status: selectFilter({
    label: 'status',
    options: () => [],
    values: ['OPEN', 'DONE'],
  }),
  type: multiSelectFilter({ label: 'type', options: () => [], param: 'types' }),
  created: dateRangeFilter({ label: 'created' }),
};

let options: FilterStateOptions = {};

@Component({ template: '' })
class Page {
  readonly filters = filterState(definitions, options);
}

describe('filterState', () => {
  async function create(url = '/page', stateOptions: FilterStateOptions = {}) {
    options = stateOptions;
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'page', component: Page }])],
    });
    const harness = await RouterTestingHarness.create();
    const page = await harness.navigateByUrl(url, Page);
    return { harness, filters: page.filters, router: TestBed.inject(Router) };
  }

  it('reads the values from the query parameters', async () => {
    const { filters } = await create(
      '/page?search=desk&status=DONE&types=BUG,STORY&created=2026-11-01..2026-11-12'
    );

    expect(filters.value()).toEqual({
      search: 'desk',
      status: 'DONE',
      type: ['BUG', 'STORY'],
      created: {
        start: new Date(2026, 10, 1),
        end: new Date(2026, 10, 12),
      },
    });
    expect(filters.activeCount()).toBe(4);
  });

  it('gives the empty values for missing and invalid parameters', async () => {
    const { filters } = await create('/page?status=LATER');

    expect(filters.value()).toEqual({
      search: '',
      status: null,
      type: [],
      created: null,
    });
    expect(filters.active()).toBe(false);
  });

  it('keeps changes in the URL and leaves out empty values', async () => {
    const { harness, filters, router } = await create('/page?search=desk');

    filters.set({ status: 'OPEN', type: ['BUG'], search: '' });
    await harness.fixture.whenStable();

    expect(router.url).toBe('/page?status=OPEN&types=BUG');
    expect(filters.value().status).toBe('OPEN');
    expect(filters.value().search).toBe('');
  });

  it('clears all filters', async () => {
    const { harness, filters, router } = await create(
      '/page?status=OPEN&types=BUG&other=1'
    );

    filters.reset();
    await harness.fixture.whenStable();

    expect(router.url).toBe('/page?other=1');
    expect(filters.active()).toBe(false);
  });

  it('reports the changed filters, but not unchanged values', async () => {
    const onChange = vi.fn();
    const { filters } = await create('/page?status=OPEN', { onChange });

    filters.set({ status: 'OPEN' });
    expect(onChange).not.toHaveBeenCalled();

    filters.set({ status: 'OPEN', type: ['BUG'], search: 'desk' });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(['type', 'search']);
  });

  it('keeps the values in memory without URL', async () => {
    const { harness, filters, router } = await create('/page', { url: false });

    filters.set({ status: 'DONE' });
    await harness.fixture.whenStable();

    expect(filters.value().status).toBe('DONE');
    expect(router.url).toBe('/page');
  });

  describe('with a default range', () => {
    const quarter = {
      start: new Date(2026, 9, 1),
      end: new Date(2026, 11, 31),
    };

    @Component({ template: '' })
    class DefaultPage {
      readonly filters = filterState({
        issued: dateRangeFilter({
          label: 'issued',
          defaultValue: () => quarter,
        }),
      });
    }

    async function createDefault(url: string) {
      TestBed.configureTestingModule({
        providers: [provideRouter([{ path: 'page', component: DefaultPage }])],
      });
      const harness = await RouterTestingHarness.create();
      const page = await harness.navigateByUrl(url, DefaultPage);
      return { harness, filters: page.filters, router: TestBed.inject(Router) };
    }

    it('gives the default without parameter, not counted as set', async () => {
      const { filters } = await createDefault('/page');

      expect(filters.value().issued).toEqual(quarter);
      expect(filters.active()).toBe(false);
    });

    it('keeps other ranges in the URL and the default out of it', async () => {
      const { harness, filters, router } = await createDefault('/page');

      filters.set({
        issued: { start: new Date(2026, 10, 1), end: new Date(2026, 10, 30) },
      });
      await harness.fixture.whenStable();
      expect(router.url).toBe('/page?issued=2026-11-01..2026-11-30');
      expect(filters.active()).toBe(true);

      filters.set({ issued: quarter });
      await harness.fixture.whenStable();
      expect(router.url).toBe('/page');
    });

    it('returns to the default when cleared', async () => {
      const { harness, filters, router } = await createDefault(
        '/page?issued=2026-11-01..2026-11-30'
      );

      filters.reset();
      await harness.fixture.whenStable();

      expect(router.url).toBe('/page');
      expect(filters.value().issued).toEqual(quarter);
    });
  });
});
