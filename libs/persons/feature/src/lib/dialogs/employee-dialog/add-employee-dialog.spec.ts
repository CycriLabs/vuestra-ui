import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { DIALOG_DATA, DialogRef } from '@eam-js/components/dialog';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { enUS } from '@eam-js/core/time';
import en from '../../../i18n/en.json';
import { AddEmployeeDialog } from './add-employee-dialog';
import { EmploymentDialogData } from './employment-model';

describe('AddEmployeeDialog', () => {
  let fixture: ComponentFixture<AddEmployeeDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#employee-${id}`)!;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';

  async function create(data: EmploymentDialogData) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        AddEmployeeDialog,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        { provide: MAT_DATE_LOCALE, useValue: enUS },
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddEmployeeDialog);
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

  it('adds an employee with the default role', async () => {
    await create({ myRole: 'ADMIN' });
    expect(text()).toContain('connected automatically');

    await enter('first-name', ' Alice ');
    await enter('last-name', 'Doe');
    await enter('email', 'alice@example.com');
    await enter('job-title', 'Developer');
    await enter('start-date', '1/2/2026');
    await submit();

    expect(close).toHaveBeenCalledWith({
      firstName: 'Alice',
      lastName: 'Doe',
      email: 'alice@example.com',
      jobTitle: 'Developer',
      role: 'EMPLOYEE',
      startDate: '2026-01-02',
      endDate: null,
    });
  });

  it('requires a first name and a valid email', async () => {
    await create({ myRole: 'OWNER' });

    await enter('email', 'alice');
    await submit();

    expect(close).not.toHaveBeenCalled();
    expect(input('first-name').getAttribute('aria-invalid')).toBe('true');
    expect(input('email').getAttribute('aria-invalid')).toBe('true');
  });

  it('rejects an end date before the start date', async () => {
    await create({ myRole: 'OWNER' });

    await enter('first-name', 'Alice');
    await enter('start-date', '1/2/2026');
    await enter('end-date', '1/1/2026');
    await submit();

    expect(close).not.toHaveBeenCalled();
    expect(text()).toContain('must not be before the start date');
  });

  it('closes with null on cancel', async () => {
    await create({ myRole: 'ADMIN' });

    Array.from(element.querySelectorAll('button'))
      .find(button => button.textContent?.trim() === 'Cancel')!
      .click();

    expect(close).toHaveBeenCalledWith(null);
  });
});
