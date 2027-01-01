import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { ProjectDto } from '@vuestra/projects/api';
import en from '../../i18n/en.json';
import { EditProjectDialog } from './edit-project-dialog';

const PROJECT = {
  slug: 'website',
  title: 'Website',
  type: 'SOFTWARE',
  state: 'ACTIVE',
  manager: 'alice',
  startDate: '2026-10-01',
  dueDate: '2026-10-31',
} as unknown as ProjectDto;

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;
Element.prototype.scrollIntoView ??= () => undefined;

describe('EditProjectDialog', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { projects: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close: vi.fn() } },
        { provide: DIALOG_DATA, useValue: { project: PROJECT } },
      ],
    });
    const fixture = TestBed.createComponent(EditProjectDialog);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    const request = await expectRequest(
      r => r.method === 'GET' && r.url.endsWith('/alice')
    );
    request.flush({
      id: 'alice',
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@example.test',
    });
    await settleFixture(fixture);
    http.verify();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('should show and save the dates as days', async () => {
    const { element } = await create();
    const start = element.querySelector<HTMLInputElement>('#startDate')!;
    const due = element.querySelector<HTMLInputElement>('#dueDate')!;
    expect(start.value).toBe('10/01/2026');
    expect(due.value).toBe('10/31/2026');

    due.value = '2026-12-24';
    due.dispatchEvent(new Event('input'));
    due.dispatchEvent(new Event('blur'));
    element.querySelector('form')?.dispatchEvent(new Event('submit'));

    const request = await expectRequest(r => r.method === 'POST');
    expect(request.request.body.data).toMatchObject({
      startDate: '2026-10-01',
      dueDate: '2026-12-24',
    });
  });

  it('should show the name of the manager', async () => {
    const { element } = await create();
    const manager = element.querySelector('#manager');

    expect(manager?.textContent).toContain('Alice Smith');
    expect(manager?.textContent).not.toContain('alice@example.test');
  });

  it('should pick the manager by name', async () => {
    const { fixture, element } = await create();
    element.querySelector<HTMLElement>('#manager')?.click();
    const persons = await expectRequest(r => r.url.endsWith('/query/persons'));
    expect(persons.request.urlWithParams).not.toContain('$sort');
    persons.flush({
      data: [
        { id: 'bob', firstName: 'Bob', email: 'bob@example.test' },
        { id: 'carol', firstName: 'Carol', lastName: 'Example' },
      ],
      meta: { count: 2, filterCount: 2, totalCount: 2 },
    });
    await settleFixture(fixture);

    const options = Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]')
    );
    expect(
      options.map(option =>
        Array.from(option.querySelectorAll('.block')).map(line =>
          line.textContent?.trim()
        )
      )
    ).toEqual([['Bob', 'bob@example.test'], ['Carol Example']]);

    options[1].click();
    await settleFixture(fixture);
    expect(element.querySelector('#manager')?.textContent).toContain(
      'Carol Example'
    );
  });

  it('should name the selects by their labels', async () => {
    const { element } = await create();
    const name = (id: string) => {
      const labelId = element
        .querySelector(`#${id}`)
        ?.getAttribute('aria-labelledby');
      return element.querySelector(`#${labelId}`)?.textContent?.trim();
    };

    expect(name('type')).toBe(en.editProjectDialog.type);
    expect(name('state')).toBe(en.editProjectDialog.state);
    expect(name('manager')).toBe(en.editProjectDialog.manager);
  });
});
