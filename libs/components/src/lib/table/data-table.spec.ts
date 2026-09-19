import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { CellDef } from './cell-def';
import { TableColumn, TableState } from './column';
import { DataTable } from './data-table';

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
  selector: 'test-host-component',
  imports: [DataTable, CellDef],
  template: `
    <eamx-data-table
      [columns]="columns"
      [data]="data()"
      [pageSize]="pageSize()"
      [rowId]="rowId"
      [selectable]="selectable()"
      [selected]="selected()"
      [totalItems]="totalItems()"
      (selectedChange)="selected.set($event)"
      (stateChange)="state.set($event)"
    >
      <ng-template eamxCellDef="amount" let-row>
        <span class="custom-cell">#{{ row.amount }}</span>
      </ng-template>
    </eamx-data-table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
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

  readonly rowId = (row: Row) => row.id;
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

  it('shows the empty row when there is no data', () => {
    host.data.set([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('table.empty');
  });
});
