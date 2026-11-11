import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import en from '../../../i18n/en.json';
import {
  WatchlistEntryGroupsDialog,
  WatchlistEntryGroupsDialogData,
} from './watchlist-entry-groups-dialog';

describe('WatchlistEntryGroupsDialog', () => {
  let fixture: ComponentFixture<WatchlistEntryGroupsDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const checkbox = (name: string) => {
    const label = Array.from(element.querySelectorAll('label')).find(
      candidate => candidate.textContent?.trim() === name
    );
    return element.querySelector(
      `#${label?.getAttribute('for')}`
    ) as HTMLInputElement;
  };
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    ) as HTMLButtonElement;

  beforeEach(async () => {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        WatchlistEntryGroupsDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DialogRef, useValue: { close } },
        {
          provide: DIALOG_DATA,
          useValue: {
            name: 'Apple Inc.',
            ticker: 'AAPL',
            groups: [
              {
                id: 'group-dividends',
                name: 'Dividend stocks',
                position: 0,
                entryCount: 1,
              },
              {
                id: 'group-growth',
                name: 'Growth',
                position: 1,
                entryCount: 1,
              },
              { id: 'group-value', name: 'Value', position: 2, entryCount: 0 },
            ],
            groupIds: ['group-growth'],
          } satisfies WatchlistEntryGroupsDialogData,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WatchlistEntryGroupsDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('checks the current groups of the security', () => {
    expect(element.textContent).toContain('Groups of AAPL');
    expect(checkbox('Dividend stocks').checked).toBe(false);
    expect(checkbox('Growth').checked).toBe(true);
    expect(checkbox('Value').checked).toBe(false);
  });

  it('closes with the chosen groups in the order of the groups', async () => {
    checkbox('Value').click();
    checkbox('Dividend stocks').click();
    await fixture.whenStable();

    button('Save').click();

    expect(close).toHaveBeenCalledWith([
      'group-dividends',
      'group-growth',
      'group-value',
    ]);
  });

  it('closes without groups once all are unchecked', async () => {
    checkbox('Growth').click();
    await fixture.whenStable();

    button('Save').click();

    expect(close).toHaveBeenCalledWith([]);
  });

  it('closes with nothing when cancelled', () => {
    button('Cancel').click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
