import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DueDate, isOverdue } from './due-date';
import { provideUiTesting, text } from './testing';

@Component({
  imports: [DueDate],
  template: `<due-date [date]="due()" [done]="done()" [today]="today" />`,
})
class TestHost {
  readonly today = new Date(2026, 10, 9, 12);
  readonly due = signal<string | undefined>('2026-11-01');
  readonly done = signal(false);
}

describe('isOverdue', () => {
  const today = new Date(2026, 10, 9, 23, 30);

  it('is overdue from the day after the due date', () => {
    expect(isOverdue('2026-11-08', false, today)).toBe(true);
    expect(isOverdue('2026-11-09', false, today)).toBe(false);
    expect(isOverdue('2026-11-09T00:00:00', false, today)).toBe(false);
  });

  it('is never overdue when done or without a due date', () => {
    expect(isOverdue('2026-11-08', true, today)).toBe(false);
    expect(isOverdue(undefined, false, today)).toBe(false);
  });
});

describe('DueDate', () => {
  it('marks past due dates of open work as overdue', async () => {
    TestBed.configureTestingModule(provideUiTesting());
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const dueDate = () =>
      (fixture.nativeElement as HTMLElement).querySelector('due-date');

    expect(text(dueDate())).toBe('Nov 1, 2026 · overdue');
    expect(dueDate()?.classList).toContain('text-destructive');

    host.done.set(true);
    await fixture.whenStable();
    expect(text(dueDate())).toBe('Nov 1, 2026');

    host.due.set(undefined);
    await fixture.whenStable();
    expect(text(dueDate())).toBe('—');
  });
});
