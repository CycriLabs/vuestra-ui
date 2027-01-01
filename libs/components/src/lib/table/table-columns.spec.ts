import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { of } from 'rxjs';
import { TableColumnSettings, TableSettingsStorage } from '../table-settings';
import { TableColumn } from './column';
import { DataTable } from './data-table';
import { tableState } from './table-store';

interface Row {
  id: string;
  name: string;
  amount: number;
  note: string;
}

const COLUMNS: TableColumn<Row>[] = [
  { id: 'name', header: 'Name', sortable: true, required: true },
  { id: 'amount', header: 'Amount' },
  { id: 'note', header: 'Note', hidden: true },
];

class MemoryStorage extends TableSettingsStorage {
  settings: TableColumnSettings | null = null;

  load() {
    return of(this.settings);
  }

  save(_tableId: string, settings: TableColumnSettings | null) {
    this.settings = settings;
    return of(undefined);
  }
}

@Component({
  imports: [DataTable],
  template: `<vx-data-table [data]="rows" [store]="table" />`,
})
class TestHost {
  readonly rows: Row[] = [
    { id: 'b', name: 'Bob', amount: 2, note: 'two' },
    { id: 'a', name: 'Alice', amount: 1, note: 'one' },
  ];
  readonly table = tableState({ id: 'rows', columns: COLUMNS, url: false });
}

describe('TableColumns', () => {
  let storage: MemoryStorage;

  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              table: {
                columns: 'Columns',
                moveColumn: 'Move {{column}}',
                resetColumns: 'Show the default columns',
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        { provide: TableSettingsStorage, useValue: storage },
      ],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    return { fixture, element, table: fixture.componentInstance.table };
  }

  beforeEach(() => (storage = new MemoryStorage()));

  const headers = (element: HTMLElement) =>
    Array.from(element.querySelectorAll('th')).map(
      // without the icon of the sort button
      header => header.textContent?.replace(/arrow_\w+/, '').trim() ?? ''
    );

  function button(root: ParentNode, text: string): HTMLButtonElement {
    const match = Array.from(root.querySelectorAll('button')).find(
      candidate =>
        candidate.textContent?.includes(text) ||
        candidate.getAttribute('aria-label') === text
    );
    if (!match) {
      throw new Error(`No button "${text}"`);
    }
    return match;
  }

  function panel(): HTMLElement {
    const element = document.querySelector<HTMLElement>(
      '[data-test="columns"]'
    );
    if (!element) {
      throw new Error('No columns panel');
    }
    return element;
  }

  function checkbox(label: string): HTMLInputElement {
    const match = Array.from(panel().querySelectorAll('label')).find(
      candidate => candidate.textContent?.includes(label)
    );
    const input = match
      ? document.querySelector<HTMLInputElement>(`input#${match.htmlFor}`)
      : null;
    if (!input) {
      throw new Error(`No checkbox "${label}"`);
    }
    return input;
  }

  it('shows the chosen columns and lets the user show more', async () => {
    const { fixture, element } = await create();
    expect(headers(element)).toEqual(['Name', 'Amount']);

    button(element, 'Columns').click();
    await fixture.whenStable();
    expect(checkbox('Amount').checked).toBe(true);
    expect(checkbox('Note').checked).toBe(false);

    checkbox('Note').click();
    await fixture.whenStable();

    expect(headers(element)).toEqual(['Name', 'Amount', 'Note']);
    expect(storage.settings).toEqual({
      order: ['amount', 'note'],
      visible: ['amount', 'note'],
    });
  });

  it('closes on Escape and keeps the key from the page', async () => {
    const { fixture, element } = await create();
    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);

    button(element, 'Columns').click();
    await fixture.whenStable();
    panel()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await fixture.whenStable();
    window.removeEventListener('keydown', onWindow);

    expect(document.querySelector('[data-test="columns"]')).toBeNull();
    expect(onWindow).not.toHaveBeenCalled();
  });

  it('moves a column with the arrow keys of its handle', async () => {
    const { fixture, element } = await create();
    button(element, 'Columns').click();
    await fixture.whenStable();
    checkbox('Note').click();
    await fixture.whenStable();

    const handle = button(panel(), 'Move Note');
    handle.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true })
    );
    await fixture.whenStable();

    expect(headers(element)).toEqual(['Name', 'Note', 'Amount']);
    expect(document.activeElement?.getAttribute('aria-label')).toBe(
      'Move Note'
    );
  });

  it('shows the default columns again', async () => {
    storage.settings = { order: ['note', 'amount'], visible: ['note'] };
    const { fixture, element } = await create();
    expect(headers(element)).toEqual(['Name', 'Note']);

    button(element, 'Columns').click();
    await fixture.whenStable();
    button(panel(), 'Show the default columns').click();
    await fixture.whenStable();

    expect(headers(element)).toEqual(['Name', 'Amount']);
    expect(storage.settings).toBeNull();
  });

  it('keeps the focus in the popup after a reset, so that Escape closes it', async () => {
    storage.settings = { order: ['note', 'amount'], visible: ['note'] };
    const { fixture, element } = await create();
    // only an attached element can have the focus
    document.body.append(element);

    button(element, 'Columns').click();
    await fixture.whenStable();
    const reset = button(panel(), 'Show the default columns');
    reset.focus();
    reset.click();
    await fixture.whenStable();

    expect(reset.isConnected).toBe(false);
    expect(panel().contains(document.activeElement)).toBe(true);

    document.activeElement?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await fixture.whenStable();

    expect(document.querySelector('[data-test="columns"]')).toBeNull();
    expect(document.activeElement).toBe(button(element, 'Columns'));
  });

  it('takes page and sort from the store', async () => {
    const { fixture, element, table } = await create();

    button(element, 'Name').click();
    await fixture.whenStable();

    expect(table.state().sort).toEqual({ columnId: 'name', direction: 'asc' });
    expect(
      Array.from(element.querySelectorAll('td')).map(cell =>
        cell.textContent?.trim()
      )
    ).toEqual(['Alice', '1', 'Bob', '2']);
  });
});
