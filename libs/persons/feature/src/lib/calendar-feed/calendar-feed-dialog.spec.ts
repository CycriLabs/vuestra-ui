import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { DialogRef } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { CalendarFeedApiService } from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { CalendarFeedDialog } from './calendar-feed-dialog';

describe('CalendarFeedDialog', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<CalendarFeedDialog>;
  let element: HTMLElement;
  let feed: { read: Mock; regenerate: Mock; revoke: Mock; feedUrl: Mock };
  let confirm: Mock;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );
  const urlInput = () =>
    element.querySelector<HTMLInputElement>('#calendar-feed-url');

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await vi.waitFor(() => expect(queryClient.isMutating()).toBe(0));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function create(active: boolean) {
    confirm = vi.fn(() => of(true));
    feed = {
      read: vi.fn(() =>
        of(active ? { active, created: '2026-11-01T09:30:00' } : { active })
      ),
      regenerate: vi.fn(() =>
        of({ active: true, created: '2026-11-08T10:00:00', token: 'secret' })
      ),
      revoke: vi.fn(() => of(undefined)),
      feedUrl: vi.fn(
        (token: string) => `https://api.example.com/feeds/${token}.ics`
      ),
    };
    await TestBed.configureTestingModule({
      imports: [
        CalendarFeedDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close: vi.fn() } },
        { provide: CalendarFeedApiService, useValue: feed },
        { provide: ConfirmationService, useValue: { open: confirm } },
        {
          provide: ToastService,
          useValue: { success: vi.fn(), error: vi.fn() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarFeedDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await vi.waitFor(() => expect(feed.read).toHaveBeenCalled());
    await settle();
  }

  it('creates a subscription and shows its URL once', async () => {
    await create(false);
    expect(text()).toContain('You have no calendar subscription yet.');
    expect(button('Revoke')).toBeUndefined();

    button('Create subscription')!.click();
    await settle();

    expect(confirm).not.toHaveBeenCalled();
    expect(urlInput()!.value).toBe('https://api.example.com/feeds/secret.ics');
    expect(text()).toContain('it is not shown again');
    expect(text()).toContain('Google Calendar');
  });

  it('shows since when a subscription exists, without its URL', async () => {
    await create(true);

    expect(element.querySelector('[data-test="feed-active"]')).not.toBeNull();
    expect(text()).toContain('Nov 1, 2026');
    expect(urlInput()).toBeNull();
    expect(button('Create subscription')).toBeUndefined();
  });

  it('regenerates the URL once confirmed', async () => {
    await create(true);

    button('Regenerate')!.click();
    await settle();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'persons.calendarFeed.regenerateConfirmation.title',
      })
    );
    expect(feed.regenerate).toHaveBeenCalled();
    expect(urlInput()!.value).toContain('secret.ics');
  });

  it('revokes the subscription once confirmed', async () => {
    await create(true);

    button('Revoke')!.click();
    await settle();

    expect(feed.revoke).toHaveBeenCalled();
    expect(text()).toContain('You have no calendar subscription yet.');
  });
});
