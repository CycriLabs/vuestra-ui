import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { ApiError } from '@vuestra/core/http';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { SprintDto } from '@vuestra/projects/api';
import en from '../../../i18n/en.json';
import { CompleteSprintDialog } from './complete-sprint-dialog';
import { SprintDialog } from './sprint-dialog';
import { StartSprintDialog } from './start-sprint-dialog';

const SPRINT: SprintDto = {
  id: 'sprint-1',
  name: 'Sprint 1',
  goal: 'Ship it',
  startDate: '2026-10-26',
  endDate: '2026-11-06',
  state: 'PLANNED',
  projectId: 'p-1',
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

describe('sprint dialogs', () => {
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const query = <T extends Element>(selector: string) =>
    element.querySelector<T>(selector) as T;
  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const type = async (
    fixture: ComponentFixture<unknown>,
    selector: string,
    value: string
  ) => {
    const input = query<HTMLInputElement | HTMLTextAreaElement>(selector);
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const submit = async (fixture: ComponentFixture<unknown>) => {
    query<HTMLFormElement>('form').dispatchEvent(
      new Event('submit', { cancelable: true })
    );
    await fixture.whenStable();
  };

  async function create<T>(component: new () => T, data: object) {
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
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    });
    const fixture = TestBed.createComponent(component);
    element = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
    return fixture as ComponentFixture<unknown>;
  }

  afterEach(() => element.remove());

  describe('SprintDialog', () => {
    it('creates a sprint', async () => {
      const save = vi.fn(() => Promise.resolve());
      const fixture = await create(SprintDialog, { save });

      expect(text()).toContain('Create sprint');
      await type(fixture, '#sprint-name', 'Sprint 2');
      await type(fixture, '#sprint-goal', 'Reports');
      await submit(fixture);

      const sprint = {
        name: 'Sprint 2',
        goal: 'Reports',
        startDate: '',
        endDate: '',
      };
      expect(save).toHaveBeenCalledWith(sprint);
      expect(close).toHaveBeenCalledWith(sprint);
    });

    it('edits a sprint and rejects an end before the start', async () => {
      const save = vi.fn(() => Promise.resolve());
      const fixture = await create(SprintDialog, { sprint: SPRINT, save });

      expect(text()).toContain('Edit sprint');
      expect(query<HTMLInputElement>('#sprint-name').value).toBe('Sprint 1');
      expect(query<HTMLInputElement>('#sprint-start').value).toBe('2026-10-26');

      await type(fixture, '#sprint-end', '2026-10-25');
      await submit(fixture);

      expect(save).not.toHaveBeenCalled();
      expect(text()).toContain(
        'The end date must not be before the start date.'
      );
    });

    it('stays open and shows the error if saving fails', async () => {
      const save = vi.fn(() =>
        Promise.reject(new ApiError('Scrum is not enabled', 400))
      );
      const fixture = await create(SprintDialog, { save });

      await type(fixture, '#sprint-name', 'Sprint 2');
      await submit(fixture);

      expect(close).not.toHaveBeenCalled();
      expect(text()).toContain('Scrum is not enabled');
    });
  });

  describe('StartSprintDialog', () => {
    it('starts with the planned dates and goal', async () => {
      const start = vi.fn(() => Promise.resolve());
      const fixture = await create(StartSprintDialog, {
        sprint: SPRINT,
        issues: { issues: 3, estimation: 90 },
        start,
      });

      expect(text()).toContain('Start Sprint 1');
      expect(text()).toContain('3 issue(s) with an estimation of 1h 30m');
      expect(query<HTMLTextAreaElement>('#start-sprint-goal').value).toBe(
        'Ship it'
      );

      await type(fixture, '#start-sprint-end', '2026-11-13');
      await submit(fixture);

      const request = {
        startDate: '2026-10-26',
        endDate: '2026-11-13',
        goal: 'Ship it',
      };
      expect(start).toHaveBeenCalledWith(request);
      expect(close).toHaveBeenCalledWith(request);
    });

    it('proposes two weeks from today without planned dates', async () => {
      await create(StartSprintDialog, {
        sprint: { ...SPRINT, startDate: undefined, endDate: undefined },
        issues: { issues: 0, estimation: 0 },
        start: vi.fn(),
        today: new Date(2026, 9, 24),
      });

      expect(query<HTMLInputElement>('#start-sprint-start').value).toBe(
        '2026-10-24'
      );
      expect(query<HTMLInputElement>('#start-sprint-end').value).toBe(
        '2026-11-06'
      );
    });
  });

  describe('CompleteSprintDialog', () => {
    const data = {
      sprint: { ...SPRINT, state: 'ACTIVE' },
      done: { issues: 2, estimation: 480 },
      unfinished: { issues: 1, estimation: 60 },
      plannedSprints: [{ ...SPRINT, id: 'sprint-2', name: 'Sprint 2' }],
    };

    it('shows the done and unfinished issues', async () => {
      await create(CompleteSprintDialog, { ...data, complete: vi.fn() });

      expect(text()).toContain('Complete Sprint 1');
      expect(query('[data-testid="done"]').textContent?.trim()).toBe(
        '2 issue(s), 8h'
      );
      expect(query('[data-testid="unfinished"]').textContent?.trim()).toBe(
        '1 issue(s), 1h'
      );
    });

    it('moves the unfinished issues into the backlog by default', async () => {
      const complete = vi.fn(() => Promise.resolve());
      const fixture = await create(CompleteSprintDialog, {
        ...data,
        complete,
      });

      expect(query('vx-select').textContent).toContain('Backlog');
      await submit(fixture);

      expect(complete).toHaveBeenCalledWith({});
      expect(close).toHaveBeenCalledWith({});
    });

    it('moves the unfinished issues into a planned sprint', async () => {
      const complete = vi.fn(() => Promise.resolve());
      const fixture = await create(CompleteSprintDialog, {
        ...data,
        complete,
      });

      (
        fixture.componentInstance as {
          model: { set(value: { targetSprintId: string }): void };
        }
      ).model.set({ targetSprintId: 'sprint-2' });
      await fixture.whenStable();
      expect(query('vx-select').textContent).toContain('Sprint 2');
      await submit(fixture);

      expect(complete).toHaveBeenCalledWith({ targetSprintId: 'sprint-2' });
    });

    it('has no target if all issues are done', async () => {
      await create(CompleteSprintDialog, {
        ...data,
        unfinished: { issues: 0, estimation: 0 },
        complete: vi.fn(),
      });

      expect(query('vx-select')).toBeNull();
      expect(text()).toContain('All issues of the sprint are done.');
    });
  });
});
