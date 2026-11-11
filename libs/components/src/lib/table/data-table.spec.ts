import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { CellDef } from './cell-def';
import { TableColumn, TableState } from './column';
import { DataTable } from './data-table';
import { RowDetailDef } from './row-detail-def';

interface Row {
  id: string;
  name: string;
  amount: number;
}

const ROWS: Row[] = [
  { id: 'c', name: 'Charlie', amount: 3 },
  { id: 'a', name: 'Alice', amount: 1 },
  { id: 'b', name: 'Bob', amount: 2 },
];

@Component({
  selector: 'vx-test-host',
  imports: [DataTable, CellDef],
  template: `
    <vx-data-table
      [columns]="columns"
      [data]="data()"
      [navigable]="navigable()"
      [pageSize]="pageSize()"
      [rowId]="rowId"
      [selectable]="selectable()"
      [selected]="selected()"
      [totalItems]="totalItems()"
      (rowActivate)="activated.set($event)"
      (selectedChange)="selected.set($event)"
      (stateChange)="state.set($event)"
    >
      <ng-template let-row vxCellDef="amount">
        <span class="custom-cell">#{{ row.amount }}</span>
      </ng-template>
    </vx-data-table>
  `,
})
class TestHostComponent {
  readonly columns: TableColumn<Row>[] = [
    { id: 'name', header: 'Name', sortable: true },
    { id: 'amount', header: 'Amount', template: 'amount' },
  ];

  readonly data = signal<Row[]>(ROWS);
  readonly pageSize = signal(25);
  readonly selectable = signal(false);
  readonly selected = signal<readonly Row[]>([]);
  readonly totalItems = signal<number | undefined>(undefined);
  readonly state = signal<TableState | null>(null);
  readonly navigable = signal(false);
  readonly activated = signal<Row | null>(null);

  readonly rowId = (row: Row) => row.id;
}

@Component({
  selector: 'vx-expandable-host',
  imports: [DataTable, RowDetailDef],
  template: `
    <vx-data-table [columns]="columns" [data]="data()" [rowId]="rowId">
      <ng-template let-row vxRowDetailDef>
        <span class="detail">Details of {{ row.name }}</span>
      </ng-template>
    </vx-data-table>
  `,
})
class ExpandableHostComponent {
  readonly columns: TableColumn<Row>[] = [
    { id: 'name', header: 'Name', sortable: true },
  ];

  readonly data = signal<Row[]>(ROWS);

  readonly rowId = (row: Row) => row.id;
}

@Component({
  selector: 'vx-aligned-host',
  imports: [DataTable],
  template: `<vx-data-table [columns]="columns" [data]="data" />`,
})
class AlignedHostComponent {
  readonly columns: TableColumn<Row>[] = [
    { id: 'name', header: 'Name' },
    { id: 'id', header: 'Id', align: 'center' },
    { id: 'amount', header: 'Amount', align: 'end', sortable: true },
  ];

  readonly data = ROWS;
}

describe('DataTable', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  function cellTexts(column: number): string[] {
    return fixture.debugElement
      .queryAll(By.css('tbody tr[cdk-row]'))
      .map(row =>
        row.queryAll(By.css('td'))[column].nativeElement.textContent.trim()
      );
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideRouter([])],
    });

    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders a header and a row per data item', () => {
    const headers = fixture.debugElement
      .queryAll(By.css('th[cdk-header-cell]'))
      // Strip the sort indicator, which renders as an icon ligature.
      .map(cell =>
        cell.nativeElement.textContent
          .replace(/arrow_(upward|downward)/, '')
          .trim()
      );

    expect(headers).toEqual(['Name', 'Amount']);
    expect(cellTexts(0)).toEqual(['Charlie', 'Alice', 'Bob']);
  });

  it('renders a registered cell template instead of the raw value', () => {
    const custom = fixture.debugElement.queryAll(By.css('.custom-cell'));

    expect(custom.map(cell => cell.nativeElement.textContent.trim())).toEqual([
      '#3',
      '#1',
      '#2',
    ]);
  });

  it('sorts client-side and cycles asc → desc → unsorted', () => {
    const sortButton = fixture.debugElement.query(
      By.css('th[cdk-header-cell] button')
    );

    sortButton.nativeElement.click();
    fixture.detectChanges();
    expect(cellTexts(0)).toEqual(['Alice', 'Bob', 'Charlie']);

    sortButton.nativeElement.click();
    fixture.detectChanges();
    expect(cellTexts(0)).toEqual(['Charlie', 'Bob', 'Alice']);

    sortButton.nativeElement.click();
    fixture.detectChanges();
    expect(cellTexts(0)).toEqual(['Charlie', 'Alice', 'Bob']);
  });

  it('pages client-side data', () => {
    host.pageSize.set(2);
    fixture.detectChanges();

    expect(cellTexts(0)).toEqual(['Charlie', 'Alice']);
  });

  it('leaves the rows untouched and reports state in server-side mode', () => {
    host.totalItems.set(120);
    fixture.detectChanges();

    fixture.debugElement
      .query(By.css('th[cdk-header-cell] button'))
      .nativeElement.click();
    fixture.detectChanges();

    // Data is rendered as delivered, the sort is only reported.
    expect(cellTexts(0)).toEqual(['Charlie', 'Alice', 'Bob']);
    expect(host.state()).toEqual({
      pageIndex: 1,
      pageSize: 25,
      sort: { columnId: 'name', direction: 'asc' },
    });
  });

  it('selects rows by id', () => {
    host.selectable.set(true);
    fixture.detectChanges();

    const checkbox = fixture.debugElement.queryAll(
      By.css('tbody tr[cdk-row] input[type="checkbox"]')
    )[1];
    checkbox.nativeElement.click();
    fixture.detectChanges();

    expect(host.selected().map(row => row.id)).toEqual(['a']);

    // A refetch delivering new object identities keeps the selection.
    host.data.set(ROWS.map(row => ({ ...row })));
    fixture.detectChanges();

    expect(checkbox.nativeElement.checked).toBe(true);
  });

  describe('navigable', () => {
    function press(key: string, target: EventTarget = document.body) {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      );
      fixture.detectChanges();
    }

    function activeRow(): string | undefined {
      return fixture.nativeElement
        .querySelector('tr[data-active]')
        ?.querySelector('td')
        ?.textContent.trim();
    }

    beforeEach(() => {
      host.navigable.set(true);
      fixture.detectChanges();
    });

    it('moves the active row with the arrow keys and wraps', () => {
      expect(activeRow()).toBe('Charlie');

      press('ArrowDown');
      expect(activeRow()).toBe('Alice');

      press('ArrowUp');
      press('ArrowUp');
      expect(activeRow()).toBe('Bob');
    });

    it('emits the active row on Enter', () => {
      press('ArrowDown');
      press('Enter');

      expect(host.activated()?.id).toBe('a');
    });

    it('changes the page with left and right, but not while typing', () => {
      host.pageSize.set(2);
      fixture.detectChanges();

      const input = document.createElement('input');
      document.body.appendChild(input);
      press('ArrowRight', input);
      expect(cellTexts(0)).toEqual(['Charlie', 'Alice']);
      input.remove();

      press('ArrowRight');
      expect(cellTexts(0)).toEqual(['Bob']);
      expect(activeRow()).toBe('Bob');

      press('ArrowLeft');
      expect(cellTexts(0)).toEqual(['Charlie', 'Alice']);
    });

    it('leaves the keys to buttons', () => {
      const button = document.createElement('button');
      document.body.appendChild(button);
      press('ArrowDown', button);
      button.remove();

      expect(activeRow()).toBe('Charlie');
    });

    it('has no active row unless navigable', () => {
      host.navigable.set(false);
      fixture.detectChanges();
      press('ArrowDown');

      expect(activeRow()).toBeUndefined();
    });
  });

  it('shows the empty row when there is no data', () => {
    host.data.set([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('table.empty');
  });
});

describe('DataTable with row details', () => {
  let fixture: ComponentFixture<ExpandableHostComponent>;

  const toggles = () =>
    fixture.debugElement
      .queryAll(By.css('button[aria-expanded]'))
      .map(toggle => toggle.nativeElement as HTMLButtonElement);
  const details = () =>
    fixture.debugElement
      .queryAll(By.css('.detail'))
      .map(detail => detail.nativeElement.textContent.trim());

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    });

    fixture = TestBed.createComponent(ExpandableHostComponent);
    fixture.detectChanges();
  });

  it('renders the rows collapsed with a toggle each', () => {
    expect(toggles().map(toggle => toggle.ariaExpanded)).toEqual([
      'false',
      'false',
      'false',
    ]);
    expect(details()).toEqual([]);
  });

  it('expands and collapses a row', () => {
    const toggle = toggles()[1];

    toggle.click();
    fixture.detectChanges();

    expect(toggle.ariaExpanded).toBe('true');
    expect(details()).toEqual(['Details of Alice']);
    const detail = fixture.nativeElement.querySelector(
      `#${toggle.getAttribute('aria-controls')}`
    );
    expect(detail.textContent).toContain('Details of Alice');
    expect(detail.closest('tr').hidden).toBe(false);

    toggle.click();
    fixture.detectChanges();

    expect(toggle.ariaExpanded).toBe('false');
    expect(details()).toEqual([]);
    expect(detail.closest('tr').hidden).toBe(true);
  });

  it('keeps a row expanded by id when the data is refetched', () => {
    toggles()[0].click();
    fixture.detectChanges();

    fixture.componentInstance.data.set(ROWS.map(row => ({ ...row })));
    fixture.detectChanges();

    expect(details()).toEqual(['Details of Charlie']);
  });
});

describe('DataTable column alignment', () => {
  it('aligns the headers like their column', () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    });

    const fixture = TestBed.createComponent(AlignedHostComponent);
    fixture.detectChanges();

    const alignments = fixture.debugElement
      .queryAll(By.css('th[cdk-header-cell]'))
      .map(cell =>
        ['text-start', 'text-center', 'text-end'].filter(name =>
          cell.nativeElement.classList.contains(name)
        )
      );

    expect(alignments).toEqual([['text-start'], ['text-center'], ['text-end']]);
  });
});
