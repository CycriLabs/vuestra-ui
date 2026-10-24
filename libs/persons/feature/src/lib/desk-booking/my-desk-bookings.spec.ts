import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { ToastService } from '@eam-js/components/toast';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import {
  DeskBookingsApiService,
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from '@eam-js/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { FakeDeskBookings } from '../testing/fake-desk-bookings';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { MyDeskBookings } from './my-desk-bookings';

const [OWNED] = TEST_ORGANIZATIONS;

describe('MyDeskBookings', () => {
  let fixture: ComponentFixture<MyDeskBookings>;
  let element: HTMLElement;
  let confirm: ReturnType<typeof vi.fn>;

  const rows = () => Array.from(element.querySelectorAll('tbody tr'));
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await vi.waitFor(() => expect(queryClient.isMutating()).toBe(0));
    await fixture.whenStable();
  }

  async function render() {
    fixture = TestBed.createComponent(MyDeskBookings);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await vi.waitFor(async () => {
      await settle();
      expect(rows().length).toBeGreaterThan(1);
    });
  }

  beforeEach(async () => {
    confirm = vi.fn(() => of(true));
    await TestBed.configureTestingModule({
      imports: [
        MyDeskBookings,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              'deskBookingSlot.fullDay': 'Full day',
              'deskBookingSlot.morning': 'Morning',
              'deskBookingSlot.afternoon': 'Afternoon',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ConfirmationService, useValue: { open: confirm } },
        {
          provide: ToastService,
          useValue: { success: vi.fn(), error: vi.fn() },
        },
        {
          provide: DeskBookingsApiService,
          useFactory: () => new FakeDeskBookings(OWNED.id),
        },
        {
          provide: OrganizationsApiService,
          useValue: {
            list: () =>
              of({
                data: [OWNED],
                meta: { count: 1, filterCount: 1, totalCount: 1 },
              }),
          },
        },
      ],
    }).compileComponents();
  });

  it('lists my upcoming bookings in date and slot order', async () => {
    await render();

    expect(rows()).toHaveLength(2);
    expect(rows()[0].textContent).toContain('Afternoon');
    expect(rows()[0].textContent).toContain('A-4');
    expect(rows()[1].textContent).toContain('B-1');
    expect(text()).toContain(OWNED.name);
    expect(text()).toContain('HQ office');
  });

  it('caches the active organizations as the overview does', async () => {
    await render();

    // The organizations overview reads the same cache entry.
    expect(
      TestBed.inject(QueryClient).getQueryData(
        ORGANIZATIONS_KEYS.list('ACTIVE')
      )
    ).toEqual([OWNED]);
  });

  it('links to the plan on the date of the booking', async () => {
    await render();

    const link = rows()[1].querySelector('a')!;
    expect(link.getAttribute('href')).toContain('date=');
    expect(link.getAttribute('href')).toContain('slot=FULL_DAY');
  });

  it('cancels a booking after confirmation', async () => {
    await render();

    rows()[0].querySelector<HTMLButtonElement>('button')!.click();
    await settle();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        params: expect.objectContaining({ desk: 'A-4', slot: 'Afternoon' }),
      })
    );
    await vi.waitFor(async () => {
      await settle();
      expect(rows()).toHaveLength(1);
    });
  });
});
