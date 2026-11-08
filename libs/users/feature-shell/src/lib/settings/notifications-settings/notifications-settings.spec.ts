import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { NotificationPreferenceDto } from '@vuestra/users/api';
import { NotificationPreferencesApiService } from '@vuestra/users/data-access';
import { Observable, of, throwError } from 'rxjs';
import en from '../../../i18n/en.json';
import { NotificationsSettings } from './notifications-settings';

describe('NotificationsSettings', () => {
  let fixture: ComponentFixture<NotificationsSettings>;
  let element: HTMLElement;
  let stored: NotificationPreferenceDto[];
  let client: {
    mine: ReturnType<typeof vi.fn>;
    updateMine: ReturnType<typeof vi.fn>;
  };

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const toggle = (type: string, channel = 'email') =>
    element.querySelector(
      `[data-test="toggle-${type}-${channel}"] button[role="switch"]`
    ) as HTMLButtonElement;

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await vi.waitFor(() => expect(queryClient.isMutating()).toBe(0));
    fixture.detectChanges();
    await fixture.whenStable();
  }

  async function render() {
    fixture = TestBed.createComponent(NotificationsSettings);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    stored = [
      { type: 'DESK_BOOKING_CREATED', channel: 'email', enabled: true },
      { type: 'DESK_BOOKING_REMINDER', channel: 'email', enabled: false },
      { type: 'ROOM_BOOKING_INVITATION', channel: 'email', enabled: true },
    ];
    client = {
      mine: vi.fn(() => of(stored.map(preference => ({ ...preference })))),
      updateMine: vi.fn(
        (preferences: NotificationPreferenceDto[]): Observable<void> => {
          stored = stored.map(
            preference =>
              preferences.find(
                changed =>
                  changed.type === preference.type &&
                  changed.channel === preference.channel
              ) ?? preference
          );
          return of(undefined);
        }
      ),
    };
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { settings: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: NotificationPreferencesApiService, useValue: client },
      ],
    }).compileComponents();
  });

  it('lists every type with a switch per channel', async () => {
    await render();

    expect(text()).toContain('Email');
    expect(text()).toContain('You booked a desk');
    expect(text()).toContain('Reminder the day before a desk booking');
    expect(text()).toContain('Someone invited you to a meeting room booking');
    expect(toggle('DESK_BOOKING_CREATED').getAttribute('aria-checked')).toBe(
      'true'
    );
    expect(toggle('DESK_BOOKING_REMINDER').getAttribute('aria-checked')).toBe(
      'false'
    );
    expect(toggle('DESK_BOOKING_REMINDER').getAttribute('aria-label')).toBe(
      'Reminder the day before a desk booking via Email'
    );
  });

  it('saves only the toggled preference', async () => {
    await render();

    toggle('DESK_BOOKING_CREATED').click();
    await settle();

    expect(client.updateMine).toHaveBeenCalledWith([
      { type: 'DESK_BOOKING_CREATED', channel: 'email', enabled: false },
    ]);
    expect(toggle('DESK_BOOKING_CREATED').getAttribute('aria-checked')).toBe(
      'false'
    );
  });

  it('shows the validation error and restores the switch if the update is rejected', async () => {
    client.updateMine.mockReturnValue(
      throwError(
        () =>
          new ApiError(
            'The notification channel email is not available',
            400,
            [],
            'VALIDATION_ERROR'
          )
      )
    );
    await render();

    toggle('DESK_BOOKING_REMINDER').click();
    await settle();

    expect(
      element.querySelector('[data-test="update-error"]')?.textContent
    ).toContain('The notification channel email is not available');
    expect(toggle('DESK_BOOKING_REMINDER').getAttribute('aria-checked')).toBe(
      'false'
    );
  });

  it('shows types and channels the client does not know by their id', async () => {
    stored = [
      {
        type: 'NEW_TYPE' as NotificationPreferenceDto['type'],
        channel: 'slack',
        enabled: true,
      },
    ];
    await render();

    expect(text()).toContain('NEW_TYPE');
    expect(text()).toContain('slack');
  });
});
