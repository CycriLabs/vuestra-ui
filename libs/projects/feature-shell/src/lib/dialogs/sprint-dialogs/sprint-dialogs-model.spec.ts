import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { TestBed } from '@angular/core/testing';
import { SprintDto } from '@vuestra/projects/api';
import {
  formatLocalDate,
  SprintModel,
  sprintSchema,
  startSprintSchema,
  toCompleteSprint,
  toCreateSprint,
  toSprintModel,
  toStartSprint,
  toStartSprintModel,
  toUpdateSprint,
} from './sprint-dialogs-model';

const SPRINT: SprintDto = {
  id: 'sprint-1',
  name: 'Sprint 1',
  state: 'PLANNED',
  projectId: 'p-1',
  creator: 'alice',
  created: '2026-10-01T08:00:00Z',
  updated: '2026-10-01T08:00:00Z',
};

const MODEL: SprintModel = {
  name: ' Sprint 2 ',
  goal: '',
  startDate: '2026-11-02',
  endDate: '',
};

describe('sprint dialogs model', () => {
  it('formats dates in local time', () => {
    expect(formatLocalDate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('edits new and existing sprints', () => {
    expect(toSprintModel()).toEqual({
      name: '',
      goal: '',
      startDate: '',
      endDate: '',
    });
    expect(
      toSprintModel({ ...SPRINT, goal: 'Ship', startDate: '2026-10-26' })
    ).toEqual({
      name: 'Sprint 1',
      goal: 'Ship',
      startDate: '2026-10-26',
      endDate: '',
    });
  });

  it('creates sprints without empty fields', () => {
    expect(toCreateSprint(MODEL)).toEqual({
      name: 'Sprint 2',
      startDate: '2026-11-02',
    });
  });

  it('removes an empty goal on update and keeps empty dates', () => {
    expect(toUpdateSprint(MODEL)).toEqual({
      name: 'Sprint 2',
      goal: '',
      startDate: '2026-11-02',
    });
  });

  it('proposes the planned dates for the start', () => {
    expect(
      toStartSprintModel(
        {
          ...SPRINT,
          goal: 'Ship',
          startDate: '2026-11-02',
          endDate: '2026-11-13',
        },
        new Date(2026, 9, 24)
      )
    ).toEqual({ startDate: '2026-11-02', endDate: '2026-11-13', goal: 'Ship' });
  });

  it('proposes two weeks from today for unplanned dates', () => {
    expect(toStartSprintModel(SPRINT, new Date(2026, 9, 24))).toEqual({
      startDate: '2026-10-24',
      endDate: '2026-11-06',
      goal: '',
    });
    expect(
      toStartSprintModel({ ...SPRINT, startDate: '2026-12-28' }, new Date())
        .endDate
    ).toBe('2027-01-10');
  });

  it('starts with the trimmed goal', () => {
    expect(
      toStartSprint({
        startDate: '2026-10-26',
        endDate: '2026-11-06',
        goal: ' Ship ',
      })
    ).toEqual({ startDate: '2026-10-26', endDate: '2026-11-06', goal: 'Ship' });
  });

  it('completes into the backlog or a planned sprint', () => {
    expect(toCompleteSprint({ targetSprintId: '' })).toEqual({});
    expect(toCompleteSprint({ targetSprintId: 'sprint-2' })).toEqual({
      targetSprintId: 'sprint-2',
    });
  });

  describe('schemas', () => {
    const messages = { endBeforeStart: () => 'End before start' };

    it('requires a name and an end date not before the start date', () => {
      TestBed.runInInjectionContext(() => {
        const model = signal<SprintModel>({
          name: ' ',
          goal: '',
          startDate: '2026-11-02',
          endDate: '2026-11-01',
        });
        const sprintForm = form(model, sprintSchema(messages));

        expect(sprintForm.name().invalid()).toBe(true);
        expect(sprintForm.endDate().errors()[0]?.message).toBe(
          'End before start'
        );

        model.set({ ...model(), name: 'Sprint 1', endDate: '2026-11-02' });

        expect(sprintForm().valid()).toBe(true);
      });
    });

    it('accepts sprints without dates', () => {
      TestBed.runInInjectionContext(() => {
        const sprintForm = form(
          signal<SprintModel>({
            name: 'Sprint 1',
            goal: '',
            startDate: '',
            endDate: '',
          }),
          sprintSchema(messages)
        );

        expect(sprintForm().valid()).toBe(true);
      });
    });

    it('requires both dates to start', () => {
      TestBed.runInInjectionContext(() => {
        const startForm = form(
          signal({ startDate: '2026-11-02', endDate: '', goal: '' }),
          startSprintSchema(messages)
        );

        expect(startForm.endDate().invalid()).toBe(true);
      });
    });
  });
});
