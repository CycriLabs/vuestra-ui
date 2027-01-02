import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@vuestra/core/i18n';
import { PageEvent, Paginator, PaginatorSize } from './paginator';

@Component({
  selector: 'vx-test-host',
  imports: [Paginator],
  template: `
    <vx-paginator
      [currentPage]="currentPage()"
      [disabled]="disabled()"
      [pageSize]="pageSize()"
      [pageSizeOptions]="[10, 25, 50]"
      [showPageSizeSelector]="true"
      [size]="size()"
      [totalItems]="100"
      (page)="events.push($event)"
    />
    <vx-paginator
      [currentPage]="1"
      [showPageSizeSelector]="true"
      [totalItems]="100"
    />
  `,
})
class TestHostComponent {
  readonly currentPage = signal(3);
  readonly pageSize = signal(25);
  readonly disabled = signal(false);
  readonly size = signal<PaginatorSize>('md');
  readonly events: PageEvent[] = [];
}

const EN = {
  paginator: {
    label: 'Pagination',
    rowsPerPage: 'Rows per page',
    range: '{{start}} - {{end}} of {{total}}',
    emptyRange: '0 of {{total}}',
    pageOf: '{{page}} of {{count}}',
    firstPage: 'First page',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    lastPage: 'Last page',
    page: 'Page {{page}}',
  },
};
const DE = {
  paginator: {
    label: 'Seitennavigation',
    rowsPerPage: 'Zeilen pro Seite',
    range: '{{start}} - {{end}} von {{total}}',
    emptyRange: '0 von {{total}}',
    pageOf: '{{page}} von {{count}}',
    firstPage: 'Erste Seite',
    previousPage: 'Vorherige Seite',
    nextPage: 'Nächste Seite',
    lastPage: 'Letzte Seite',
    page: 'Seite {{page}}',
  },
};

describe('Paginator', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  const triggers = () =>
    Array.from(
      fixture.nativeElement.querySelectorAll('[role="combobox"]')
    ) as HTMLElement[];
  const trigger = () => triggers()[0];
  const options = () =>
    Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]')
    ) as HTMLElement[];
  const optionLabel = (option: HTMLElement) =>
    option.querySelector('span')?.textContent?.trim();

  async function pick(label: string) {
    trigger().click();
    await fixture.whenStable();
    options()
      .find(option => optionLabel(option) === label)
      ?.click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    // jsdom does not implement scrolling; the listbox keeps its active option in view.
    Element.prototype.scrollIntoView = vi.fn();
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: EN, de: DE },
          translocoConfig: {
            availableLangs: ['en', 'de'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
          },
          preloadLangs: true,
        }),
      ],
    });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('renders the page size as a vx-select without a native select', () => {
    expect(fixture.nativeElement.querySelector('select')).toBeNull();
    expect(trigger().textContent).toContain('25');
  });

  it('labels each page size select without ids', () => {
    for (const select of triggers()) {
      expect(select.getAttribute('aria-label')).toBe('Rows per page');
      expect(select.id).toBe('');
    }
  });

  it('lists the page size options', async () => {
    trigger().click();
    await fixture.whenStable();

    expect(options().map(optionLabel)).toEqual(['10', '25', '50']);
  });

  it('emits the new page size and resets to the first page', async () => {
    await pick('50');

    expect(host.events).toEqual([
      { pageIndex: 1, length: 100, pageSize: 50, previousPageIndex: 3 },
    ]);
    expect(trigger().textContent).toContain('50');
  });

  it('does not emit when the current page size is picked again', async () => {
    await pick('25');

    expect(host.events).toEqual([]);
  });

  it('uses the new page size for page navigation', async () => {
    await pick('50');
    host.currentPage.set(1);
    await fixture.whenStable();
    host.events.length = 0;

    const next = fixture.nativeElement.querySelector(
      'button[aria-label="Next page"]'
    ) as HTMLButtonElement;
    next.click();

    expect(host.events[0].pageSize).toBe(50);
  });

  it('follows changes of the pageSize input', async () => {
    host.pageSize.set(10);
    await fixture.whenStable();

    expect(trigger().textContent).toContain('10');
  });

  it('disables the page size select with the paginator', async () => {
    host.disabled.set(true);
    await fixture.whenStable();

    expect(trigger().getAttribute('aria-disabled')).toBe('true');
  });

  it.each([
    ['sm', 'min-h-8', 'h-8'],
    ['md', 'min-h-9', 'h-9'],
    ['lg', 'min-h-10', 'h-10'],
  ] as const)(
    'sizes the page size select like the buttons for size %s',
    async (size, selectHeight, buttonHeight) => {
      host.size.set(size);
      await fixture.whenStable();

      const next = fixture.nativeElement.querySelector(
        'button[aria-label="Next page"]'
      ) as HTMLButtonElement;
      expect(trigger().classList).toContain(selectHeight);
      expect(next.classList).toContain(buttonHeight);
    }
  );

  describe('texts', () => {
    async function create(inputs: Record<string, unknown>) {
      const paginator = TestBed.createComponent(Paginator);
      for (const [name, value] of Object.entries(inputs)) {
        paginator.componentRef.setInput(name, value);
      }
      await paginator.whenStable();
      return paginator;
    }

    async function use(lang: string, paginator: ComponentFixture<Paginator>) {
      TestBed.inject(TranslocoService).setActiveLang(lang);
      await paginator.whenStable();
    }

    /** The visible texts, without the select and the icons of the buttons. */
    const texts = ({ nativeElement }: ComponentFixture<Paginator>) =>
      Array.from<HTMLElement>(
        nativeElement.querySelectorAll(
          'span[aria-hidden="true"], [aria-live="polite"]'
        )
      )
        .filter(element => !element.closest('vx-select'))
        .map(element => element.textContent?.replace(/\s+/g, ' ').trim());

    const labels = ({ nativeElement }: ComponentFixture<Paginator>) =>
      Array.from<HTMLElement>(
        nativeElement.querySelectorAll('nav, [role="combobox"], button')
      ).map(element => element.getAttribute('aria-label'));

    it('follow the language', async () => {
      const paginator = await create({
        currentPage: 2,
        pageSize: 10,
        showFirstLastButtons: true,
        showPageSizeSelector: true,
        totalItems: 42,
      });
      const english = ['Rows per page:', '11 - 20 of 42', '2 of 5'];
      expect(texts(paginator)).toEqual(english);
      expect(labels(paginator)).toEqual([
        'Pagination',
        'Rows per page',
        'First page',
        'Previous page',
        'Next page',
        'Last page',
      ]);

      await use('de', paginator);
      expect(texts(paginator)).toEqual([
        'Zeilen pro Seite:',
        '11 - 20 von 42',
        '2 von 5',
      ]);
      expect(labels(paginator)).toEqual([
        'Seitennavigation',
        'Zeilen pro Seite',
        'Erste Seite',
        'Vorherige Seite',
        'Nächste Seite',
        'Letzte Seite',
      ]);

      await use('en', paginator);
      expect(texts(paginator)).toEqual(english);
    });

    it('name the buttons of the pages', async () => {
      const paginator = await create({
        currentPage: 1,
        pageSize: 10,
        simpleMode: true,
        totalItems: 20,
      });
      expect(labels(paginator)).toEqual(['Pagination', 'Page 1', 'Page 2']);

      await use('de', paginator);
      expect(labels(paginator)).toEqual([
        'Seitennavigation',
        'Seite 1',
        'Seite 2',
      ]);
    });

    it('show an empty range without items', async () => {
      const paginator = await create({
        currentPage: 1,
        showPageNumbers: true,
        totalItems: 0,
      });
      expect(texts(paginator)).toEqual(['0 of 0']);

      await use('de', paginator);
      expect(texts(paginator)).toEqual(['0 von 0']);
    });
  });
});
