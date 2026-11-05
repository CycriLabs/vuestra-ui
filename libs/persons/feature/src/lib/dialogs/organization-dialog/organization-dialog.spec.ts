import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { OrganizationDto } from '@vuestra/persons/api';
import en from '../../../i18n/en.json';
import { OrganizationDialog } from './organization-dialog';
import { OrganizationDialogData } from './organization-model';

const ORGANIZATION: OrganizationDto = {
  id: 'org-1',
  name: 'CycriLabs GmbH',
  email: 'office@cycrilabs.com',
  address: {
    country: 'DE',
    region: '',
    zipCode: '76131',
    city: 'Karlsruhe',
    street: 'Kaiserstraße',
    houseNumber: '1',
    created: '2026-10-17T09:12:00',
    updated: '2026-10-17T09:12:00',
  },
  status: 'ACTIVE',
  myRole: 'OWNER',
  employeeCount: 12,
  created: '2026-10-17T09:12:00',
  updated: '2026-10-17T09:12:00',
};

describe('OrganizationDialog', () => {
  let fixture: ComponentFixture<OrganizationDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#organization-${id}`)!;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function create(data: OrganizationDialogData | null) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        OrganizationDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OrganizationDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function enter(id: string, value: string) {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  it('creates an organization with name, email and address', async () => {
    await create(null);
    expect(text()).toContain('Create Organization');

    await enter('name', ' CycriLabs GmbH ');
    await enter('email', 'office@cycrilabs.com');
    await enter('city', 'Karlsruhe');
    await enter('country', 'DE');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'CycriLabs GmbH',
      email: 'office@cycrilabs.com',
      address: { city: 'Karlsruhe', country: 'DE' },
    });
  });

  it('sends no email and address if left blank', async () => {
    await create({});

    await enter('name', 'CycriLabs GmbH');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'CycriLabs GmbH',
      email: null,
      address: null,
    });
  });

  it('requires a name and a valid email', async () => {
    await create(null);

    await enter('email', 'not-an-email');
    await submit();

    expect(close).not.toHaveBeenCalled();
    expect(input('name').getAttribute('aria-invalid')).toBe('true');
    expect(input('email').getAttribute('aria-invalid')).toBe('true');
  });

  it('prefills an organization to edit and keeps unchanged values', async () => {
    await create({ organization: ORGANIZATION });
    expect(text()).toContain('Edit Organization');
    expect(input('name').value).toBe('CycriLabs GmbH');
    expect(input('street').value).toBe('Kaiserstraße');

    await enter('email', '');
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'CycriLabs GmbH',
      email: null,
      address: {
        country: 'DE',
        zipCode: '76131',
        city: 'Karlsruhe',
        street: 'Kaiserstraße',
        houseNumber: '1',
      },
    });
  });

  it('closes with null on cancel', async () => {
    await create(null);

    element.querySelector<HTMLButtonElement>('button[type="button"]')!.click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
