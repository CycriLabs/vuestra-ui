import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { DialogRef } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { WatchlistDto, WatchlistGroupDto } from '@vuestra/finances/api';
import {
  SecuritiesApiService,
  WatchlistApiService,
} from '@vuestra/finances/data-access';
import { Observable, of, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import { WatchlistGroupsDialog } from './watchlist-groups-dialog';
import { WatchlistStore } from './watchlist.store';

const GROUPS: WatchlistGroupDto[] = [
  {
    id: 'group-dividends',
    name: 'Dividend stocks',
    position: 0,
    entryCount: 2,
  },
  { id: 'group-growth', name: 'Growth', position: 1, entryCount: 1 },
];

const watchlist = (groups: WatchlistGroupDto[] = GROUPS): WatchlistDto => ({
  data: [],
  meta: { count: 0, filterCount: 0, totalCount: 0 },
  groups,
});

describe('WatchlistGroupsDialog', () => {
  let fixture: ComponentFixture<WatchlistGroupsDialog>;
  let element: HTMLElement;
  let service: {
    read: ReturnType<typeof vi.fn<() => Observable<WatchlistDto>>>;
    createGroup: ReturnType<typeof vi.fn>;
    updateGroup: ReturnType<typeof vi.fn>;
    deleteGroup: ReturnType<typeof vi.fn>;
    reorderGroups: ReturnType<typeof vi.fn>;
  };
  let confirm: ReturnType<typeof vi.fn>;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const names = () =>
    Array.from(
      element.querySelectorAll('[data-test="group"] .font-medium')
    ).map(name => name.textContent?.trim());
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(
      candidate =>
        candidate.getAttribute('aria-label') === label ||
        candidate.textContent?.trim().endsWith(label)
    ) as HTMLButtonElement;
  const type = (input: HTMLInputElement, value: string) => {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  };
  const createInput = () =>
    element.querySelector(
      '[data-test="create-group"] input'
    ) as HTMLInputElement;
  const renameInput = () =>
    element.querySelector(
      '[data-test="rename-group"] input'
    ) as HTMLInputElement;
  const submitCreate = async (name: string) => {
    type(createInput(), name);
    element
      .querySelector('[data-test="create-group"]')
      ?.dispatchEvent(new Event('submit'));
    await settleFixture(fixture);
  };

  beforeEach(async () => {
    service = {
      read: vi.fn(() => of(watchlist())),
      createGroup: vi.fn(() => of(GROUPS[0])),
      updateGroup: vi.fn(() => of(GROUPS[0])),
      deleteGroup: vi.fn(() => of(undefined)),
      reorderGroups: vi.fn(() => of(GROUPS)),
    };
    confirm = vi.fn(() => of(true));
    toast = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [
        WatchlistGroupsDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        WatchlistStore,
        { provide: DialogRef, useValue: { close: vi.fn() } },
        { provide: ToastService, useValue: toast },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: WatchlistApiService, useValue: service },
        {
          provide: SecuritiesApiService,
          useValue: { priceSyncStatus: () => of(null) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WatchlistGroupsDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settleFixture(fixture);
  });

  it('lists the groups in their order with their number of securities', () => {
    expect(names()).toEqual(['Dividend stocks', 'Growth']);
    expect(text()).toContain('Securities: 2');
  });

  it('tells when there are no groups', async () => {
    service.read.mockReturnValue(of(watchlist([])));
    TestBed.inject(WatchlistStore).reload();
    await settleFixture(fixture);

    expect(text()).toContain('There are no groups yet.');
  });

  it('creates a group with the trimmed name', async () => {
    const created = {
      id: 'group-new',
      name: 'Turnaround',
      position: 2,
      entryCount: 0,
    };
    service.read.mockReturnValue(of(watchlist([...GROUPS, created])));

    await submitCreate('  Turnaround ');

    expect(service.createGroup).toHaveBeenCalledWith(
      expect.objectContaining({ data: { name: 'Turnaround' } })
    );
    expect(toast.success).toHaveBeenCalledWith({
      message: 'finances.sec-watchlist.groups.created',
    });
    expect(names()).toEqual(['Dividend stocks', 'Growth', 'Turnaround']);
    expect(createInput().value).toBe('');
  });

  it('rejects a blank name and a name of another group regardless of case', async () => {
    await submitCreate('   ');
    await submitCreate('growth ');

    expect(service.createGroup).not.toHaveBeenCalled();
    expect(text()).toContain('A group with this name exists already.');
  });

  it('shows a name the backend rejects as duplicate at its field', async () => {
    service.createGroup.mockReturnValue(
      throwError(() => new ApiError('Conflict', 409))
    );

    const parallel = {
      id: 'group-value',
      name: 'Value',
      position: 2,
      entryCount: 0,
    };
    service.read.mockReturnValue(of(watchlist([...GROUPS, parallel])));

    await submitCreate('value');

    expect(text()).toContain('A group with this name exists already.');
    expect(toast.error).not.toHaveBeenCalled();
    // the group created in parallel is listed
    expect(names()).toEqual(['Dividend stocks', 'Growth', 'Value']);
  });

  it('shows other errors of creating a group as toast', async () => {
    service.createGroup.mockReturnValue(
      throwError(() => new ApiError('Internal Server Error', 500))
    );

    await submitCreate('Value');

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.groups.errors.create',
      message: 'Internal Server Error',
    });
  });

  it('renames a group inline', async () => {
    button('Rename Growth').click();
    await settleFixture(fixture);
    type(renameInput(), 'Growth stocks');
    service.read.mockReturnValue(
      of(watchlist([GROUPS[0], { ...GROUPS[1], name: 'Growth stocks' }]))
    );

    button('Save the name').click();
    await settleFixture(fixture);

    expect(service.updateGroup).toHaveBeenCalledWith(
      'group-growth',
      expect.objectContaining({ data: { name: 'Growth stocks' } })
    );
    expect(element.querySelector('[data-test="rename-group"]')).toBeNull();
    expect(names()).toEqual(['Dividend stocks', 'Growth stocks']);
  });

  it('rejects renaming a group to the name of another one', async () => {
    button('Rename Growth').click();
    await settleFixture(fixture);
    type(renameInput(), 'DIVIDEND STOCKS');

    button('Save the name').click();
    await settleFixture(fixture);

    expect(service.updateGroup).not.toHaveBeenCalled();
    expect(text()).toContain('A group with this name exists already.');
  });

  it('cancels renaming with escape', async () => {
    button('Rename Growth').click();
    await settleFixture(fixture);
    type(renameInput(), 'Something else');

    renameInput().dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await settleFixture(fixture);

    expect(service.updateGroup).not.toHaveBeenCalled();
    expect(names()).toEqual(['Dividend stocks', 'Growth']);
  });

  it('deletes a group after confirmation', async () => {
    service.read.mockReturnValue(of(watchlist([GROUPS[1]])));

    button('Delete Dividend stocks').click();
    await settleFixture(fixture);

    expect(confirm).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.groups.delete-title',
      message: 'finances.sec-watchlist.groups.delete-message',
      params: { name: 'Dividend stocks' },
    });
    expect(service.deleteGroup).toHaveBeenCalledWith('group-dividends');
    expect(names()).toEqual(['Growth']);
  });

  it('keeps a group when the deletion is not confirmed', async () => {
    confirm.mockReturnValue(of(false));

    button('Delete Dividend stocks').click();
    await settleFixture(fixture);

    expect(service.deleteGroup).not.toHaveBeenCalled();
  });

  it('moves a group down with the arrow key on its handle', async () => {
    const handle = button(
      'Move Dividend stocks; use the arrow keys to move it up or down'
    );

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
    await settleFixture(fixture);

    expect(service.reorderGroups).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { groupIds: ['group-growth', 'group-dividends'] },
      })
    );
    expect(names()).toEqual(['Growth', 'Dividend stocks']);
  });

  it('does not move the first group up', async () => {
    button(
      'Move Dividend stocks; use the arrow keys to move it up or down'
    ).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    await settleFixture(fixture);

    expect(service.reorderGroups).not.toHaveBeenCalled();
  });

  it('shows the order of the backend again if reordering failed', async () => {
    service.reorderGroups.mockReturnValue(
      throwError(() => new ApiError('Bad Request', 400))
    );

    button(
      'Move Growth; use the arrow keys to move it up or down'
    ).dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    await settleFixture(fixture);

    expect(toast.error).toHaveBeenCalledWith({
      title: 'finances.sec-watchlist.groups.errors.reorder',
      message: 'Bad Request',
    });
    expect(names()).toEqual(['Dividend stocks', 'Growth']);
  });
});
