import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { WorkflowStateCategory } from '@vuestra/projects/api';
import { provideUiTesting, text } from './testing';
import { WorkflowStateLabel } from './workflow-state-label';

@Component({
  imports: [WorkflowStateLabel],
  template: `<workflow-state-label [state]="state()" />`,
})
class TestHost {
  readonly state = signal<
    { name: string; category: WorkflowStateCategory } | undefined
  >({ name: 'Review', category: 'IN_PROGRESS' });
}

describe('WorkflowStateLabel', () => {
  it('shows the state with a dot of its category, or a dash', async () => {
    TestBed.configureTestingModule(provideUiTesting());
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;

    expect(text(element.querySelector('workflow-state-label'))).toBe('Review');
    expect(
      element.querySelector('workflow-state-label [aria-hidden]')?.className
    ).toContain('bg-info');

    fixture.componentInstance.state.set(undefined);
    await fixture.whenStable();
    expect(text(element.querySelector('workflow-state-label'))).toBe('—');
  });
});
