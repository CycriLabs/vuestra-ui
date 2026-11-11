import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { MilestoneDto, ProjectDto } from '@vuestra/projects/api';
import en from '../../i18n/en.json';
import { MilestoneDialog, MilestoneDialogData } from './milestone-dialog';

const PROJECT = { slug: 'my-project', title: 'My Project' } as ProjectDto;

const MILESTONE: MilestoneDto = {
  id: '6f1c2a8e-0000-4000-8000-000000000001',
  version: '1.0',
  description: 'First release',
  startDate: '2026-10-01',
  dueDate: '2026-10-31',
  closed: true,
  creator: 'alice',
  created: '2026-09-01T08:00:00Z',
  updated: '2026-09-01T08:00:00Z',
};

const API = 'https://api.cycrilabs.com/api/business/command/projects';

describe('MilestoneDialog', () => {
  let fixture: ComponentFixture<MilestoneDialog>;
  let element: HTMLElement;
  let httpController: HttpTestingController;
  let close: ReturnType<typeof vi.fn>;

  const query = <T extends Element>(selector: string) =>
    element.querySelector<T>(selector) as T;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const type = (selector: string, value: string) => {
    const input = query<HTMLInputElement>(selector);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };
  const submit = () => {
    query<HTMLFormElement>('form').dispatchEvent(
      new Event('submit', { cancelable: true })
    );
    fixture.detectChanges();
  };

  async function create(data: MilestoneDialogData) {
    close = vi.fn();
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
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    });
    httpController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(MilestoneDialog);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
  }

  afterEach(() => {
    element.remove();
    httpController.verify();
  });

  it('creates a milestone', async () => {
    await create({ project: PROJECT });

    expect(text()).toContain('Create New Milestone');
    type('#version', '2.0');
    type('#dueDate', '2026-12-24');
    submit();

    const request = await expectRequest({
      method: 'POST',
      url: `${API}/my-project/milestones`,
    });
    expect(request.request.body.data).toEqual({
      version: '2.0',
      description: '',
      startDate: null,
      dueDate: '2026-12-24',
    });
    request.flush({ data: { ...MILESTONE, version: '2.0' } });
    await settleFixture(fixture);

    expect(close).toHaveBeenCalledWith(true);
  });

  it('edits a milestone and keeps its state', async () => {
    await create({ project: PROJECT, milestone: MILESTONE });

    expect(text()).toContain('Edit Milestone');
    expect(query<HTMLInputElement>('#version').value).toBe('1.0');
    expect(query<HTMLInputElement>('#startDate').value).toBe('10/01/2026');
    expect(query<HTMLInputElement>('#dueDate').value).toBe('10/31/2026');

    type('#version', '1.0.1');
    type('#startDate', '');
    submit();

    const request = await expectRequest({
      method: 'POST',
      url: `${API}/my-project/milestones/${MILESTONE.id}`,
    });
    expect(request.request.body.data).toEqual({
      version: '1.0.1',
      description: 'First release',
      dueDate: '2026-10-31',
      closed: true,
    });
    request.flush({ data: '200' });
    await settleFixture(fixture);

    expect(close).toHaveBeenCalledWith(true);
  });

  it('stays open and shows the error if saving fails', async () => {
    await create({ project: PROJECT, milestone: MILESTONE });

    submit();
    (await expectRequest(`${API}/my-project/milestones/${MILESTONE.id}`)).flush(
      null,
      { status: 400, statusText: 'Bad Request' }
    );
    await settleFixture(fixture);

    expect(close).not.toHaveBeenCalled();
    expect(text()).toContain('code 400');
  });
});
