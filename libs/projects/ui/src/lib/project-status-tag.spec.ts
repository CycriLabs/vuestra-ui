import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ProjectState } from '@vuestra/projects/api';
import { ProjectStatusTag } from './project-status-tag';
import { provideUiTesting, text } from './testing';

@Component({
  imports: [ProjectStatusTag],
  template: `<project-status-tag [state]="state()" />`,
})
class TestHost {
  readonly state = signal<ProjectState>('ACTIVE');
}

describe('ProjectStatusTag', () => {
  it('shows active projects as success tag, others as outline', async () => {
    TestBed.configureTestingModule(provideUiTesting());
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const tag = () =>
      (fixture.nativeElement as HTMLElement).querySelector(
        'project-status-tag vx-tag'
      );

    expect(tag()?.className).toContain('tag-success');
    // as high as the outline tags next to it
    expect(tag()?.classList).toContain('border');

    fixture.componentInstance.state.set('ARCHIVED');
    await fixture.whenStable();
    expect(text(tag())).toBe('Archived');
    expect(tag()?.classList).toContain('border');
    expect(tag()?.classList).not.toContain('bg-muted');
  });
});
