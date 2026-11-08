import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DeskBookingDto } from '@vuestra/persons/api';
import {
  DeskBookingSettingsApiService,
  DeskBookingsApiService,
} from '@vuestra/persons/data-access';
import { addDays, format, startOfDay } from 'date-fns';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { ChangeDeskBookingDialog } from './change-desk-booking-dialog';

const DATE = format(addDays(startOfDay(new Date()), 2), 'yyyy-MM-dd');
const BOOKING = {
  id: 'booking-1',
  organizationId: 'org-1',
  floorPlanId: 'plan-1',
  floorPlanName: 'HQ',
  floorId: 'floor-1',
  deskId: 'desk-1',
  deskNumber: 'A-1',
  date: DATE,
  slot: 'MORNING',
  person: { id: 'bob', firstName: 'Bob', lastName: 'Doe' },
} as DeskBookingDto;

describe('ChangeDeskBookingDialog', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<ChangeDeskBookingDialog>;
  let element: HTMLElement;
  let close: Mock;
  let service: { freeDesks: Mock; update: Mock };
  let toast: { success: Mock; error: Mock };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function create(asAdmin: boolean, booking = BOOKING) {
    close = vi.fn();
    toast = { success: vi.fn(), error: vi.fn() };
    service = {
      freeDesks: vi.fn(() =>
        of([
          {
            floorPlanId: 'plan-2',
            floorPlanName: 'Annex',
            building: 'B',
            floorId: 'f-2',
            floorName: 'Ground floor',
            deskId: 'desk-9',
            markerId: 'm-9',
            number: 'C-9',
          },
        ])
      ),
      update: vi.fn((_id: string, payload) =>
        of({ before: BOOKING, after: { ...BOOKING, ...payload.data } })
      ),
    };
    await TestBed.configureTestingModule({
      imports: [
        ChangeDeskBookingDialog,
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
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: { booking, asAdmin } },
        { provide: DeskBookingsApiService, useValue: service },
        {
          provide: DeskBookingSettingsApiService,
          useValue: { read: () => of({ windowDays: 14 }) },
        },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ChangeDeskBookingDialog);
    element = fixture.nativeElement;
    await vi.waitFor(() => expect(service.freeDesks).toHaveBeenCalled());
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await vi.waitFor(() => expect(service.update).toHaveBeenCalled());
    await fixture.whenStable();
  }

  it('searches free desks for the person of the booking as admin', async () => {
    await create(true);

    expect(text()).toContain('Change booking of desk A-1');
    expect(service.freeDesks).toHaveBeenCalledWith('org-1', {
      date: DATE,
      slot: 'MORNING',
      personId: 'bob',
    });
  });

  it('searches free desks for the current person on own bookings', async () => {
    await create(false);

    expect(service.freeDesks).toHaveBeenCalledWith('org-1', {
      date: DATE,
      slot: 'MORNING',
    });
  });

  it('offers only parking spaces for a parking booking', async () => {
    await create(false, { ...BOOKING, deskType: 'PARKING_SPACE' });

    expect(service.freeDesks).toHaveBeenCalledWith('org-1', {
      date: DATE,
      slot: 'MORNING',
      type: 'PARKING_SPACE',
    });
  });

  it('saves the change and closes with it', async () => {
    await create(false);

    await submit();

    expect(service.update).toHaveBeenCalledWith('booking-1', {
      data: { deskId: 'desk-1', date: DATE, slot: 'MORNING' },
      metadata: {},
    });
    await vi.waitFor(() => expect(close).toHaveBeenCalled());
    expect(toast.success).toHaveBeenCalledWith({
      message: 'persons.deskBookingChanges.change.changed',
    });
  });

  it('shows the violated booking rules and stays open', async () => {
    await create(false);
    service.update.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            { code: 'PERSON_ALREADY_BOOKED', message: 'x' },
          ])
      )
    );

    await submit();

    await vi.waitFor(() =>
      expect(text()).toContain(
        'You have already booked another desk for this time.'
      )
    );
    expect(close).not.toHaveBeenCalled();
  });
});
