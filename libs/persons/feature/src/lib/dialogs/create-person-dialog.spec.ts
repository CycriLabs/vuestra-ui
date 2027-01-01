import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { PersonsClient } from '@vuestra/persons/data-access';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { PersonsOverviewStore } from '../persons-overview/persons-overview-store';
import { CreatePersonDialog } from './create-person-dialog';

describe('CreatePersonDialog', () => {
  let fixture: ComponentFixture<CreatePersonDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;
  let create: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function save(firstName: string, lastName: string, email: string) {
    const inputs = element.querySelectorAll('input');
    [firstName, lastName, email].forEach((value, index) => {
      inputs[index].value = value;
      inputs[index].dispatchEvent(new Event('input'));
    });
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await settleFixture(fixture);
  }

  beforeEach(async () => {
    close = vi.fn();
    create = vi.fn(() => of({ data: { firstName: 'Mia' }, metadata: {} }));
    await TestBed.configureTestingModule({
      imports: [
        CreatePersonDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([]),
        PersonsOverviewStore,
        { provide: PersonsClient, useValue: { create, read: () => of({}) } },
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: null },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreatePersonDialog);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settleFixture(fixture);
  });

  it('creates a natural person without asking for the type', async () => {
    expect(element.querySelector('vx-select')).toBeNull();

    await save('Mia', 'Berg', 'mia.berg@example.com');

    expect(create).toHaveBeenCalledWith({
      data: {
        personType: 'NATURAL',
        firstName: 'Mia',
        lastName: 'Berg',
        email: 'mia.berg@example.com',
      },
      metadata: {},
    });
    expect(close).toHaveBeenCalledWith(true);
  });

  it('requires a first name that is not blank', async () => {
    await save('  ', 'Berg', 'mia.berg@example.com');

    expect(create).not.toHaveBeenCalled();
    expect(text()).toContain('Please enter a valid first name.');
  });

  it('says that the email is taken', async () => {
    create.mockReturnValue(
      throwError(
        () =>
          new ApiError(
            'Person with email "mia.berg@example.com" already exists.',
            400,
            [],
            'VALIDATION_ERROR'
          )
      )
    );

    await save('Mia', 'Berg', 'mia.berg@example.com');

    expect(text()).toContain('There is already a person with this email.');
    expect(element.querySelector('vx-api-error-box')).toBeNull();
    expect(close).not.toHaveBeenCalled();
  });

  it('shows other errors as they are', async () => {
    create.mockReturnValue(
      throwError(() => new ApiError('Service unavailable', 503))
    );

    await save('Mia', 'Berg', 'mia.berg@example.com');

    expect(text()).toContain('Service unavailable');
    expect(close).not.toHaveBeenCalled();
  });
});
