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
  DeskBookingSeriesDialog,
  DeskBookingSeriesDialogData,
} from './desk-booking-series-dialog';

const START = format(addDays(startOfDay(new Date()), 1), 'yyyy-MM-dd');
const SECOND = format(addDays(startOfDay(new Date()), 8), 'yyyy-MM-dd');

describe('DeskBookingSeriesDialog', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<DeskBookingSeriesDialog>;
  let element: HTMLElement;
  let close: Mock;
  let service: { previewSeries: Mock; createSeries: Mock };
  let toast: { success: Mock; error: Mock };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );

  async function create(data: Partial<DeskBookingSeriesDialogData> = {}) {
    close = vi.fn();
    toast = { success: vi.fn(), error: vi.fn() };
    service = {
      previewSeries: vi.fn(() =>
        of([
          { date: START, violations: [] },
          {
            date: SECOND,
            violations: [{ errorCode: 'DESK_ALREADY_BOOKED', message: 'x' }],
          },
        ])
      ),
      createSeries: vi.fn(() =>
        of({
          id: 'series-1',
          occurrences: [{ id: 'b-1', date: START }],
          skipped: [{ date: SECOND, violations: [] }],
        })
      ),
    };
    await TestBed.configureTestingModule({
      imports: [
        DeskBookingSeriesDialog,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              'deskBookingSlot.fullDay': 'Full day',
              'deskBookingSlot.morning': 'Morning',
              'deskBookingSlot.afternoon': 'Afternoon',
              'deskBookingFrequency.daily': 'Daily',
              'deskBookingFrequency.weekly': 'Weekly',
            },
          },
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
            deskId: 'desk-1',
            deskNumber: 'A-1',
            floorPlanName: 'HQ',
            startDate: START,
            slot: 'MORNING',
            horizonDays: 90,
            ...data,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DeskBookingSeriesDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await vi.waitFor(() =>
      expect(service.previewSeries.mock.calls.length).toBeGreaterThan(0)
    );
    await fixture.whenStable();
  }

  it('checks the dates of a weekly series on the start weekday', async () => {
    await create();
    expect(text()).toContain('Book desk A-1 as a series');

    await submit();

    const [organizationId, recurrence] = service.previewSeries.mock.calls[0];
    expect(organizationId).toBe('org-1');
    expect(recurrence).toMatchObject({
      deskId: 'desk-1',
      slot: 'MORNING',
      startDate: START,
      frequency: 'WEEKLY',
      interval: 1,
    });
    expect(recurrence.weekdays).toHaveLength(1);
    expect(text()).toContain('1 of 2 dates can be booked');
    expect(text()).toContain(
      'Someone else booked this desk for this time in the meantime.'
    );
    expect(element.querySelectorAll('[data-occurrence]')).toHaveLength(2);
  });

  it('books the valid dates and reports the skipped ones', async () => {
    await create({ personId: 'bob', personName: 'Bob Doe' });
    expect(text()).toContain('for Bob Doe');
    await submit();

    button('Book 1 dates')!.click();
    await vi.waitFor(() => expect(close).toHaveBeenCalled());

    expect(service.createSeries.mock.calls[0][1].data).toMatchObject({
      deskId: 'desk-1',
      personId: 'bob',
    });
    expect(toast.success).toHaveBeenCalledWith({
      message: 'persons.deskBookingSeries.bookedWithSkipped',
      params: { booked: 1, skipped: 1 },
    });
    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'series-1' })
    );
  });

  it('asks to check again once the input changes', async () => {
    await create();
    await submit();
    expect(button('Book 1 dates')).toBeTruthy();

    const daily = Array.from(
      element.querySelectorAll<HTMLElement>('vx-select-button-option')
    ).find(option => option.textContent?.trim() === 'Daily')!;
    (daily.querySelector('button') ?? daily).click();
    await fixture.whenStable();

    expect(button('Book 1 dates')).toBeFalsy();
    expect(button('Check dates')).toBeTruthy();
  });

  it('reports a rejected series', async () => {
    await create();
    service.previewSeries.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            { code: 'SERIES_OUTSIDE_HORIZON', message: 'x' },
          ])
      )
    );

    await submit();

    expect(toast.error).toHaveBeenCalledWith({
      title: 'persons.deskBookingSeries.errors.check',
      message: 'The series reaches further ahead than the organization allows.',
    });
  });
});
