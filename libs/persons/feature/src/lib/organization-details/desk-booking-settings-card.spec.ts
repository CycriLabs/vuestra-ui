import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { OrganizationDto } from '@vuestra/persons/api';
import { DeskBookingSettingsApiService } from '@vuestra/persons/data-access';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { DeskBookingSettingsCard } from './desk-booking-settings-card';

const [OWNED, EMPLOYED, ARCHIVED] = TEST_ORGANIZATIONS;

@Component({
  imports: [DeskBookingSettingsCard],
  template: `<organization-desk-booking-settings
    [organization]="organization()"
  />`,
})
class Host {
  readonly organization = signal<OrganizationDto>(OWNED);
}

describe('DeskBookingSettingsCard', () => {
  type Mock = ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<Host>;
  let element: HTMLElement;
  let settings: { read: Mock; update: Mock };
  let toast: { success: Mock; error: Mock };

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#${id}`)!;
  const saveButton = () =>
    Array.from(element.querySelectorAll('button')).find(button =>
      button.textContent?.includes('Save')
    );
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function render(organization: OrganizationDto) {
    fixture = TestBed.createComponent(Host);
    fixture.componentInstance.organization.set(organization);
    element = fixture.nativeElement;
    fixture.detectChanges();
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  async function type(id: string, value: string) {
    const field = input(id);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function save() {
    saveButton()!.click();
    await vi.waitFor(() => expect(saveButton()!.disabled).toBe(false));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    settings = {
      read: vi.fn((organizationId: string) =>
        of({
          organizationId,
          windowDays: 14,
          maxUpcomingBookings: 5,
          maxUpcomingParkingBookings: 2,
          roomMaxDurationMinutes: 120,
          cancellationCutoffDays: 1,
          recurringBookingsEnabled: true,
          seriesHorizonDays: 60,
        })
      ),
      update: vi.fn((organizationId: string, payload) =>
        of({ organizationId, ...payload.data })
      ),
    };
    toast = { success: vi.fn(), error: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [
        Host,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: DeskBookingSettingsApiService, useValue: settings },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();
  });

  it('shows the settings of the organization', async () => {
    await render(OWNED);

    expect(settings.read).toHaveBeenCalledWith(OWNED.id);
    expect(input('desk-booking-window-days').value).toBe('14');
    expect(input('desk-booking-max-upcoming').value).toBe('5');
    expect(input('desk-booking-cancellation-cutoff').value).toBe('1');
  });

  it('turns recurring bookings off and keeps the horizon read-only then', async () => {
    await render(OWNED);
    expect(input('desk-booking-series-horizon').value).toBe('60');
    expect(input('desk-booking-series-horizon').readOnly).toBe(false);

    element
      .querySelector<HTMLButtonElement>('#desk-booking-recurring')!
      .click();
    await fixture.whenStable();
    expect(input('desk-booking-series-horizon').readOnly).toBe(true);
    await save();

    expect(settings.update).toHaveBeenCalledWith(OWNED.id, {
      data: expect.objectContaining({
        recurringBookingsEnabled: false,
        seriesHorizonDays: 60,
      }),
      metadata: {},
    });
  });

  it('hides booker names and turns the presence report off', async () => {
    await render(OWNED);

    element
      .querySelector<HTMLButtonElement>('#desk-booking-booker-names')!
      .click();
    element
      .querySelector<HTMLButtonElement>('#desk-booking-presence-report')!
      .click();
    await fixture.whenStable();
    await save();

    expect(settings.update).toHaveBeenCalledWith(OWNED.id, {
      data: expect.objectContaining({
        bookerNamesVisible: false,
        presenceReportEnabled: false,
      }),
      metadata: {},
    });
  });

  it('lets admins and owners save changed settings', async () => {
    await render(OWNED);

    await type('desk-booking-window-days', '30');
    await type('desk-booking-max-upcoming', '0');
    await type('desk-booking-max-upcoming-parking', '3');
    await type('desk-booking-room-max-duration', '90');
    await save();

    expect(settings.update).toHaveBeenCalledWith(OWNED.id, {
      data: {
        windowDays: 30,
        maxUpcomingBookings: 0,
        maxUpcomingParkingBookings: 3,
        roomMaxDurationMinutes: 90,
        cancellationCutoffDays: 1,
        recurringBookingsEnabled: true,
        seriesHorizonDays: 60,
        bookerNamesVisible: true,
        presenceReportEnabled: true,
      },
      metadata: {},
    });
    expect(toast.success).toHaveBeenCalledWith({
      message: 'persons.deskBookingSettings.notifications.saved',
    });
  });

  it('does not save rooms booked shorter than 15 minutes', async () => {
    await render(OWNED);

    await type('desk-booking-room-max-duration', '10');
    saveButton()!.click();
    await fixture.whenStable();

    expect(settings.update).not.toHaveBeenCalled();
  });

  it('does not save values out of range', async () => {
    await render(OWNED);

    await type('desk-booking-window-days', '400');
    await type('desk-booking-cancellation-cutoff', '-1');
    saveButton()!.click();
    await fixture.whenStable();

    expect(settings.update).not.toHaveBeenCalled();
  });

  it('shows rejected values at their fields', async () => {
    settings.update.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed.', 400, [
            {
              code: 'MAX',
              message: 'must be at most 365',
              source: 'windowDays',
            },
          ])
      )
    );
    await render(OWNED);

    await type('desk-booking-window-days', '30');
    await save();

    expect(text()).toContain('must be at most 365');
    expect(toast.error).not.toHaveBeenCalled();
  });

  it('toasts other errors', async () => {
    settings.update.mockReturnValue(
      throwError(() => new ApiError('Forbidden', 403))
    );
    await render(OWNED);

    await save();

    expect(toast.error).toHaveBeenCalledWith({
      title: 'persons.deskBookingSettings.errors.save',
      message: 'Forbidden',
    });
  });

  it('shows the settings read-only to employees', async () => {
    await render(EMPLOYED);

    expect(input('desk-booking-window-days').readOnly).toBe(true);
    expect(saveButton()).toBeUndefined();
  });

  it('shows the settings of archived organizations read-only', async () => {
    await render(ARCHIVED);

    expect(input('desk-booking-window-days').readOnly).toBe(true);
    expect(saveButton()).toBeUndefined();
    expect(text()).toContain('Archived organizations cannot be changed.');
  });
});
