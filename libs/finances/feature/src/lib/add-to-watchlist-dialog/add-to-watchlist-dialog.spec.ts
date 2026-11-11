import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dialog, DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { SecurityDto, WatchlistGroupDto } from '@vuestra/finances/api';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { SecurityDialog } from '../security-dialog';
import {
  AddToWatchlistDialog,
  AddToWatchlistDialogData,
} from './add-to-watchlist-dialog';

const SECURITIES_URL =
  'https://api.cycrilabs.com/api/business/query/accounting/securities';

const security = (extra: Partial<SecurityDto>): SecurityDto => ({
  id: 'sec-1',
  ticker: 'AAPL',
  name: 'Apple Inc.',
  currency: 'USD',
  isin: 'US0378331005',
  creator: 'alice',
  created: '2026-10-16T17:00:00',
  updated: '2026-10-16T17:00:00',
  ...extra,
});

const SECURITIES = [
  security({ id: 'sec-2', ticker: 'MSFT', name: 'Microsoft', isin: undefined }),
  security({ id: 'sec-1' }),
];

describe('AddToWatchlistDialog', () => {
  let fixture: ComponentFixture<AddToWatchlistDialog>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let close: ReturnType<typeof vi.fn>;
  let openDialog: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    ) as HTMLButtonElement;
  const radio = (ticker: string) =>
    Array.from(element.querySelectorAll('label'))
      .find(label => label.textContent?.includes(ticker))
      ?.querySelector('input[type=radio]') as HTMLInputElement;

  async function flushSecurities(url: string, securities: SecurityDto[]) {
    const request = await expectRequest(url);
    request.flush({
      data: securities,
      meta: {
        count: securities.length,
        filterCount: securities.length,
        totalCount: securities.length,
      },
    });
    await settleFixture(fixture);
  }

  beforeEach(async () => {
    close = vi.fn();
    openDialog = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        AddToWatchlistDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: DialogRef, useValue: { close } },
        { provide: Dialog, useValue: { open: openDialog } },
      ],
    }).compileComponents();
  });

  function open(data: Partial<AddToWatchlistDialogData> = {}) {
    TestBed.overrideProvider(DIALOG_DATA, {
      useValue: {
        watchedIds: ['sec-2'],
        ...data,
      } satisfies AddToWatchlistDialogData,
    });
    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AddToWatchlistDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
  }

  afterEach(() => httpController.verify());

  it('lists the securities with the watched ones disabled', async () => {
    open();
    await flushSecurities(SECURITIES_URL, SECURITIES);

    expect(text()).toContain('Apple Inc. USD · US0378331005');
    expect(text()).toContain('Microsoft USD On watchlist');
    expect(radio('AAPL').disabled).toBe(false);
    expect(radio('MSFT').disabled).toBe(true);
    expect(button('Add').disabled).toBe(true);
  });

  it('closes with the id of the selected security', async () => {
    open();
    await flushSecurities(SECURITIES_URL, SECURITIES);

    radio('AAPL').click();
    await fixture.whenStable();
    button('Add').click();

    expect(close).toHaveBeenCalledWith({ securityId: 'sec-1', groupIds: [] });
  });

  it('searches the securities by the entered term', async () => {
    open();
    await flushSecurities(SECURITIES_URL, SECURITIES);

    const input = element.querySelector(
      'input[type=search]'
    ) as HTMLInputElement;
    input.value = ' US0378 ';
    input.dispatchEvent(new Event('input'));
    await flushSecurities(`${SECURITIES_URL}?search=US0378`, [
      security({ id: 'sec-1' }),
    ]);

    expect(text()).toContain('AAPL');
    expect(text()).not.toContain('MSFT');
  });

  it('offers to create a security if none is found', async () => {
    open();
    await flushSecurities(SECURITIES_URL, []);

    expect(text()).toContain('No securities found');
    expect(text()).toContain('Create the security to add it to the watchlist.');
  });

  it('selects a created security', async () => {
    open();
    await flushSecurities(SECURITIES_URL, []);
    const created = security({ id: 'sec-3', ticker: 'SAP', name: 'SAP SE' });
    openDialog.mockReturnValue({ closed: of(created) });

    button('Create security').click();
    expect(openDialog).toHaveBeenCalledWith(
      SecurityDialog,
      expect.objectContaining({ data: {} })
    );
    // the securities are reloaded to include the created one
    await flushSecurities(SECURITIES_URL, [created]);

    expect(text()).toContain('SAP SE');
    expect(radio('SAP').checked).toBe(true);
    button('Add').click();
    expect(close).toHaveBeenCalledWith({ securityId: 'sec-3', groupIds: [] });
  });

  it('closes without a security when cancelled', async () => {
    open();
    await flushSecurities(SECURITIES_URL, SECURITIES);

    button('Cancel').click();

    expect(close).toHaveBeenCalledWith(null);
  });

  describe('groups', () => {
    const GROUPS: WatchlistGroupDto[] = [
      {
        id: 'group-dividends',
        name: 'Dividend stocks',
        position: 0,
        entryCount: 2,
      },
      { id: 'group-growth', name: 'Growth', position: 1, entryCount: 0 },
    ];
    const groupSelect = () => element.querySelector('vx-select');

    it('offers no groups while there are none', async () => {
      open();
      await flushSecurities(SECURITIES_URL, SECURITIES);

      expect(groupSelect()).toBeNull();
    });

    it('closes with the groups chosen in advance', async () => {
      open({ groups: GROUPS, groupIds: ['group-growth'] });
      await flushSecurities(SECURITIES_URL, SECURITIES);

      expect(groupSelect()?.textContent).toContain('Growth');
      expect(groupSelect()?.textContent).not.toContain('Dividend stocks');
      radio('AAPL').click();
      await fixture.whenStable();
      button('Add').click();

      expect(close).toHaveBeenCalledWith({
        securityId: 'sec-1',
        groupIds: ['group-growth'],
      });
    });

    it('drops chosen groups that do not exist', async () => {
      open({ groups: GROUPS, groupIds: ['group-deleted'] });
      await flushSecurities(SECURITIES_URL, SECURITIES);

      radio('AAPL').click();
      await fixture.whenStable();
      button('Add').click();

      expect(close).toHaveBeenCalledWith({ securityId: 'sec-1', groupIds: [] });
    });
  });

  describe('note', () => {
    const notes = () =>
      element.querySelector('#add-to-watchlist-notes') as HTMLTextAreaElement;
    const type = async (value: string) => {
      notes().value = value;
      notes().dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };

    it('closes with the trimmed note', async () => {
      open();
      await flushSecurities(SECURITIES_URL, SECURITIES);
      radio('AAPL').click();
      await type('  Buy below 200 $\nafter the split ');

      button('Add').click();

      expect(close).toHaveBeenCalledWith({
        securityId: 'sec-1',
        groupIds: [],
        notes: 'Buy below 200 $\nafter the split',
      });
    });

    it('closes without a blank note', async () => {
      open();
      await flushSecurities(SECURITIES_URL, SECURITIES);
      radio('AAPL').click();
      await type('   ');

      button('Add').click();

      expect(close).toHaveBeenCalledWith({ securityId: 'sec-1', groupIds: [] });
    });

    it('does not add with a note longer than 2,000 characters', async () => {
      open();
      await flushSecurities(SECURITIES_URL, SECURITIES);
      radio('AAPL').click();
      await type('a'.repeat(2001));

      expect(button('Add').disabled).toBe(true);
      expect(element.textContent).toContain('2001 of 2000 characters');
    });
  });
});
