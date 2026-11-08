import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { DeskBookingsApiService } from '@vuestra/persons/data-access';
import { addDays, format, startOfDay } from 'date-fns';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import {
  RoomBookingDialog,
  RoomBookingDialogData,
} from './room-booking-dialog';

const DATE = format(addDays(startOfDay(new Date()), 1), 'yyyy-MM-dd');
const EMPLOYEES = ['anna', 'bob', 'carla', 'dan', 'eve', 'finn'].map(id => ({
  personId: id,
  name: id,
}));

describe('RoomBookingDialog', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<RoomBookingDialog>;
  let element: HTMLElement;
  let close: Mock;
  let service: { book: Mock; update: Mock; cancel: Mock };
  let toast: { success: Mock; error: Mock };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  // jsdom does not scroll the active option of the selects into view
  beforeAll(() => {
    Element.prototype.scrollIntoView ??= vi.fn();
  });

  async function create(data: Partial<RoomBookingDialogData> = {}) {
    close = vi.fn();
    toast = { success: vi.fn(), error: vi.fn() };
    service = {
      book: vi.fn(() => of({ id: 'b-new' })),
      update: vi.fn(() => of({})),
      cancel: vi.fn(() => of(undefined)),
    };
    await TestBed.configureTestingModule({
      imports: [
        RoomBookingDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close } },
        { provide: DeskBookingsApiService, useValue: service },
        { provide: ToastService, useValue: toast },
        {
          provide: DIALOG_DATA,
          useValue: {
            organizationId: 'org-1',
            room: {
              deskId: 'room-1',
              number: 'R-1',
              capacity: 6,
              active: true,
              type: 'MEETING_ROOM',
              bookings: [
                {
                  id: 'other',
                  slot: 'MORNING',
                  startTime: '11:00:00',
                  endTime: '12:00:00',
                  mine: false,
                },
              ],
            },
            floorPlanName: 'Annex',
            date: DATE,
            opensAt: '08:00:00',
            closesAt: '18:00:00',
            maxMinutes: 240,
            range: { startTime: '09:00', endTime: '10:00' },
            employees: EMPLOYEES,
            ...data,
          } satisfies RoomBookingDialogData,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RoomBookingDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  async function typeTitle(title: string) {
    const input = element.querySelector<HTMLInputElement>(
      '#room-booking-title'
    )!;
    input.value = title;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('books the proposed time with a title, for the employee', async () => {
    await create({ personId: 'bob', personName: 'Bob Doe' });
    expect(text()).toContain('Book room R-1');
    expect(text()).toContain('Annex · 6 seats · open 08:00–18:00');
    expect(text()).toContain('The room is booked for Bob Doe.');

    await submit();
    // the title is required
    expect(service.book).not.toHaveBeenCalled();
    expect(text()).toContain('Enter a title.');

    await typeTitle('  Weekly sync ');
    await submit();
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith('booked'));

    const [organizationId, payload] = service.book.mock.calls[0];
    expect(organizationId).toBe('org-1');
    expect(payload.data).toEqual({
      deskId: 'room-1',
      date: DATE,
      startTime: '09:00',
      endTime: '10:00',
      title: 'Weekly sync',
      attendeeIds: [],
      personId: 'bob',
    });
    expect(toast.success).toHaveBeenCalledWith({
      message: 'persons.roomBooking.notifications.booked',
    });
  });

  it('does not book over another booking of the room', async () => {
    await create({ range: { startTime: '10:30', endTime: '11:30' } });
    await typeTitle('Review');

    await submit();

    expect(text()).toContain('The room is already booked at this time.');
    expect(service.book).not.toHaveBeenCalled();
  });

  it('does not book longer than allowed', async () => {
    await create({ range: { startTime: '12:00', endTime: '17:00' } });
    await typeTitle('Workshop');

    await submit();

    expect(text()).toContain('A meeting lasts at most 4 h.');
    expect(service.book).not.toHaveBeenCalled();
  });

  it('does not invite more people than the room seats', async () => {
    await create({
      booking: {
        id: 'mine',
        title: 'All hands',
        startTime: '09:00',
        endTime: '10:00',
        attendeeIds: EMPLOYEES.map(employee => employee.personId),
      },
    });
    expect(text()).toContain('Change booking of room R-1');

    await submit();

    expect(text()).toContain('The room has 6 seats, including yours.');
    expect(service.update).not.toHaveBeenCalled();
  });

  it('changes a booking, which does not block itself', async () => {
    await create({
      booking: {
        id: 'other',
        title: 'Planning',
        startTime: '11:00',
        endTime: '12:00',
        attendeeIds: ['anna'],
      },
    });

    await submit();
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith('changed'));

    const [bookingId, payload] = service.update.mock.calls[0];
    expect(bookingId).toBe('other');
    expect(payload.data).toMatchObject({
      deskId: 'room-1',
      startTime: '11:00',
      endTime: '12:00',
      title: 'Planning',
      attendeeIds: ['anna'],
    });
  });

  it('cancels a booking', async () => {
    await create({
      booking: {
        id: 'other',
        title: 'Planning',
        startTime: '11:00',
        endTime: '12:00',
        attendeeIds: [],
      },
    });

    element
      .querySelector<HTMLButtonElement>('[data-test="cancel-room-booking"]')!
      .click();
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith('cancelled'));

    expect(service.cancel).toHaveBeenCalledWith('other');
  });

  it('reports rejected bookings by their codes', async () => {
    await create();
    service.book.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            { code: 'OUTSIDE_OPENING_HOURS', message: 'x' },
          ])
      )
    );
    await typeTitle('Late call');

    await submit();
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalled());

    expect(toast.error).toHaveBeenCalledWith({
      title: 'persons.roomBooking.errors.book',
      message:
        'The meeting must lie within the opening hours of the floor plan.',
    });
    expect(close).not.toHaveBeenCalled();
  });
});
