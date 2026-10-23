import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { DIALOG_DATA, DialogRef } from '@eam-js/components/dialog';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { enUS } from '@eam-js/core/time';
import { EmployeeDto, OrganizationRole } from '@eam-js/persons/api';
import en from '../../../i18n/en.json';
import { EditEmploymentDialog } from './edit-employment-dialog';

const EMPLOYEE: EmployeeDto = {
  employmentId: 'emp-1',
  personId: 'person-1',
  firstName: 'Alice',
  lastName: 'Doe',
  email: 'alice@example.com',
  jobTitle: 'Developer',
  role: 'EMPLOYEE',
  startDate: '2026-01-01',
  endDate: null,
  loginStatus: 'CONNECTED',
};

describe('EditEmploymentDialog', () => {
  let fixture: ComponentFixture<EditEmploymentDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#employment-${id}`)!;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function create(myRole: OrganizationRole, employee = EMPLOYEE) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        EditEmploymentDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: MAT_DATE_LOCALE, useValue: enUS },
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: { myRole, employee } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EditEmploymentDialog);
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

  it('prefills the employment and closes with the changes', async () => {
    await create('ADMIN');
    expect(text()).toContain('Edit Employment of Alice Doe');
    expect(input('job-title').value).toBe('Developer');

    await enter('job-title', ' Lead ');
    await enter('end-date', '12/31/2026');
    await submit();

    expect(close).toHaveBeenCalledWith({
      jobTitle: 'Lead',
      role: 'EMPLOYEE',
      startDate: '2026-01-01',
      endDate: '2026-12-31',
    });
  });

  it('rejects an end date before the start date', async () => {
    await create('OWNER');

    await enter('end-date', '12/31/2025');
    await submit();

    expect(close).not.toHaveBeenCalled();
    expect(text()).toContain('must not be before the start date');
  });

  it('keeps the role of an owner for admins', async () => {
    await create('ADMIN', { ...EMPLOYEE, role: 'OWNER' });
    expect(text()).toContain('Only owners can change the role of an owner.');

    await submit();

    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'OWNER' })
    );
  });

  it('lets owners change the role of an owner', async () => {
    await create('OWNER', { ...EMPLOYEE, role: 'OWNER' });

    expect(text()).not.toContain('Only owners can change');
  });
});
