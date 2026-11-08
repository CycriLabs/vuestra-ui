import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  IssuePriority,
  ProjectState,
  WorkflowStateCategory,
} from '@vuestra/projects/api';
import { DueDate } from './due-date';
import { IssueKey } from './issue-key';
import { IssuePriorityLabel } from './issue-priority-label';
import { PersonInitialAvatar } from './person-initial-avatar';
import { ProjectStatusTag } from './project-status-tag';
import { RelativeDate } from './relative-date';
import { SprintEndTag } from './sprint-end-tag';
import { provideUiTesting, text } from './testing';
import { WorkflowStateLabel } from './workflow-state-label';

@Component({
  imports: [
    DueDate,
    IssueKey,
    IssuePriorityLabel,
    PersonInitialAvatar,
    ProjectStatusTag,
    RelativeDate,
    SprintEndTag,
    WorkflowStateLabel,
  ],
  template: `
    <issue-key [issue]="issue" />
    <workflow-state-label [state]="state()" />
    <issue-priority-label [priority]="priority()" />
    <due-date [date]="due()" [done]="done()" [today]="now" />
    <person-initial-avatar [name]="name()" />
    <project-status-tag [state]="projectState()" />
    <relative-date [date]="updated()" [now]="now" />
    <sprint-end-tag [remainingDays]="daysLeft()" />
  `,
})
class TestHost {
  readonly now = new Date(2026, 10, 9, 12);
  readonly issue = {
    businessId: 'asdf-8',
    type: 'BUG' as const,
    project: { slug: 'asdf' },
  };
  readonly state = signal<
    { name: string; category: WorkflowStateCategory } | undefined
  >({ name: 'Review', category: 'IN_PROGRESS' });
  readonly priority = signal<IssuePriority>('URGENT');
  readonly due = signal<string | undefined>('2026-11-01');
  readonly done = signal(false);
  readonly name = signal<string | undefined>('Alice Smith');
  readonly projectState = signal<ProjectState>('ACTIVE');
  readonly updated = signal<string>('2026-11-08T10:00:00');
  readonly daysLeft = signal<number | null>(5);
}

describe('projects UI blocks', () => {
  async function create() {
    const testing = provideUiTesting();
    TestBed.configureTestingModule({
      imports: testing.imports,
      providers: [...testing.providers, provideRouter([])],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const host = fixture.componentInstance;
    const query = (selector: string) => element.querySelector(selector);
    return { fixture, host, query };
  }

  it('links the issue key to the issue', async () => {
    const { query } = await create();

    const link = query('issue-key a');
    expect(link?.getAttribute('href')).toBe('/projects/asdf/issues/asdf-8');
    expect(text(link?.querySelector('.font-mono') ?? null)).toBe('asdf-8');
  });

  it('shows the state with a dot of its category', async () => {
    const { fixture, host, query } = await create();

    expect(text(query('workflow-state-label'))).toBe('Review');
    expect(query('workflow-state-label [aria-hidden]')?.className).toContain(
      'bg-info'
    );

    host.state.set(undefined);
    await fixture.whenStable();
    expect(text(query('workflow-state-label'))).toBe('—');
  });

  it.each([
    ['URGENT', 'text-destructive', 'error', 'Urgent'],
    ['HIGH', 'text-warning', 'keyboard_arrow_up', 'High'],
    ['NORMAL', 'text-muted-foreground', '', 'Normal'],
  ] as const)(
    'colors only urgent and high priorities (%s)',
    async (priority, colorClass, icon, label) => {
      const { fixture, host, query } = await create();

      host.priority.set(priority);
      await fixture.whenStable();

      const element = query('issue-priority-label');
      expect(element?.classList).toContain(colorClass);
      expect(text(element?.querySelector('vx-icon') ?? null)).toBe(icon);
      expect(text(element?.querySelector('span') ?? null)).toBe(label);
    }
  );

  it('marks past due dates of open work as overdue', async () => {
    const { fixture, host, query } = await create();

    expect(text(query('due-date'))).toBe('Nov 1, 2026 · overdue');
    expect(query('due-date')?.classList).toContain('text-destructive');

    host.done.set(true);
    await fixture.whenStable();
    expect(text(query('due-date'))).toBe('Nov 1, 2026');

    host.due.set(undefined);
    await fixture.whenStable();
    expect(text(query('due-date'))).toBe('—');
  });

  it('shows the initial with the name as label, or unassigned', async () => {
    const { fixture, host, query } = await create();

    const avatar = query('person-initial-avatar [role=img]');
    expect(text(avatar)).toBe('A');
    expect(avatar?.getAttribute('aria-label')).toBe('Alice Smith');

    host.name.set(undefined);
    await fixture.whenStable();
    expect(
      query('person-initial-avatar [role=img]')?.getAttribute('aria-label')
    ).toBe('Unassigned');
  });

  it('shows active projects as success tag, others as outline', async () => {
    const { fixture, host, query } = await create();

    expect(query('project-status-tag vx-tag')?.className).toContain(
      'tag-success'
    );

    host.projectState.set('ARCHIVED');
    await fixture.whenStable();
    const tag = query('project-status-tag vx-tag');
    expect(text(tag)).toBe('Archived');
    expect(tag?.classList).toContain('border');
    expect(tag?.classList).not.toContain('bg-muted');
  });

  it('tells recent dates relatively', async () => {
    const { fixture, host, query } = await create();

    expect(text(query('relative-date'))).toBe('Yesterday');

    host.updated.set('2026-10-25T10:00:00');
    await fixture.whenStable();
    expect(text(query('relative-date'))).toBe('Oct 25');

    host.updated.set('2025-10-25T10:00:00');
    await fixture.whenStable();
    expect(text(query('relative-date'))).toBe('Oct 25, 2025');
  });

  it.each([
    [5, '5 days left', false],
    [1, 'Last day', false],
    [0, 'Ended yesterday', true],
    [-2, 'Ended 3 days ago', true],
  ] as const)('tells %s days left as "%s"', async (days, label, error) => {
    const { fixture, host, query } = await create();

    host.daysLeft.set(days);
    await fixture.whenStable();

    const tag = query('sprint-end-tag vx-tag');
    expect(text(tag)).toBe(label);
    expect(tag?.className.includes('tag-error')).toBe(error);
  });
});
