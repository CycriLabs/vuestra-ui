import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { IssuePriority } from '@vuestra/projects/api';
import { IssuePriorityLabel } from './issue-priority-label';
import { provideUiTesting, text } from './testing';

@Component({
  imports: [IssuePriorityLabel],
  template: `<issue-priority-label [priority]="priority()" />`,
})
class TestHost {
  readonly priority = signal<IssuePriority>('URGENT');
}

describe('IssuePriorityLabel', () => {
  it.each([
    ['URGENT', 'text-destructive', 'error', 'Urgent'],
    ['HIGH', 'text-warning', 'keyboard_arrow_up', 'High'],
    ['NORMAL', 'text-muted-foreground', '', 'Normal'],
  ] as const)(
    'colors only urgent and high priorities (%s)',
    async (priority, colorClass, icon, label) => {
      TestBed.configureTestingModule(provideUiTesting());
      const fixture = TestBed.createComponent(TestHost);
      fixture.componentInstance.priority.set(priority);
      await fixture.whenStable();

      const element = (fixture.nativeElement as HTMLElement).querySelector(
        'issue-priority-label'
      );
      expect(element?.classList).toContain(colorClass);
      expect(text(element?.querySelector('vx-icon') ?? null)).toBe(icon);
      expect(text(element?.querySelector('span') ?? null)).toBe(label);
    }
  );
});
