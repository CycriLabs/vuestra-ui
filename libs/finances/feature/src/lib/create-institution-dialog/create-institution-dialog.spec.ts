import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { processErrorMapper } from '@vuestra/backend/api';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpErrorMappers } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { InstitutionDto } from '@vuestra/finances/api';
import en from '../../i18n/en.json';
import { CreateInstitutionDialog } from './create-institution-dialog';

const UPDATE_URL =
  'https://api.cycrilabs.com/api/business/command/accounting/institutions/institution-1';

/** The backend leaves out `iconUrl` if it has no value. */
const INSTITUTION: InstitutionDto = {
  id: 'institution-1',
  name: 'Example Institution',
  color: '#336699',
  type: 'INVESTMENT',
  creator: 'alice',
  created: '2026-10-16T17:00:00',
  updated: '2026-10-16T17:00:00',
};

describe('CreateInstitutionDialog', () => {
  let fixture: ComponentFixture<CreateInstitutionDialog>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let close: ReturnType<typeof vi.fn>;

  const inputs = () =>
    Array.from(element.querySelectorAll<HTMLInputElement>('input[vxInput]'));
  const iconUrlInput = () => inputs().at(-1)!;

  async function create(entity: InstitutionDto) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        CreateInstitutionDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideHttpErrorMappers(processErrorMapper),
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: { entity } },
      ],
    }).compileComponents();

    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CreateInstitutionDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  afterEach(() => httpController.verify());

  it('opens and saves an institution without an icon URL', async () => {
    await create(INSTITUTION);

    expect(inputs().map(input => input.value)).toEqual([
      'Example Institution',
      '#336699',
      '',
    ]);

    await submit();
    const request = httpController.expectOne(UPDATE_URL);
    expect(request.request.body).toEqual({
      data: {
        name: 'Example Institution',
        color: '#336699',
        type: 'INVESTMENT',
        iconUrl: '',
      },
      metadata: {},
    });
    request.flush(null);

    await vi.waitFor(() => expect(close).toHaveBeenCalledWith(true));
  });

  it('sends an empty icon URL to remove it', async () => {
    await create({ ...INSTITUTION, iconUrl: 'https://example.com/icon.png' });
    expect(iconUrlInput().value).toBe('https://example.com/icon.png');

    iconUrlInput().value = '';
    iconUrlInput().dispatchEvent(new Event('input'));
    await submit();

    const request = httpController.expectOne(UPDATE_URL);
    expect(request.request.body.data.iconUrl).toBe('');
    request.flush(null);
    await vi.waitFor(() => expect(close).toHaveBeenCalledWith(true));
  });
});
