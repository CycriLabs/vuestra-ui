import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { formatEstimation, IssueCard, IssueCardModel } from './issue-card';
import { provideUiTesting } from './testing';

const ISSUE: IssueCardModel = {
  businessId: 'EAM-42',
  title: 'Add an issue card component',
  type: 'BUG',
  priority: 'HIGH',
  estimation: 90,
  project: { slug: 'eam' },
  assignee: { name: 'Marc Scheib' },
};

@Component({
  selector: 'test-host',
  imports: [IssueCard],
  template: ` <issue-card [issue]="issue()" (opened)="opened()" /> `,
})
class TestHost {
  readonly issue = signal<IssueCardModel>(ISSUE);
  readonly opened = vi.fn();
}

describe('formatEstimation', () => {
  it.each([
    [0, '0m'],
    [45, '45m'],
    [60, '1h'],
    [90, '1h 30m'],
    [600, '10h'],
  ])('formats %i minutes as %s', (minutes, expected) => {
    expect(formatEstimation(minutes)).toBe(expected);
  });
});

describe('IssueCard', () => {
  let fixture: ComponentFixture<TestHost>;
  let element: HTMLElement;

  beforeEach(async () => {
    const testing = provideUiTesting();
    await TestBed.configureTestingModule({
      imports: [TestHost, ...testing.imports],
      providers: [provideRouter([]), ...testing.providers],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    element = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('shows business ID, title, type, priority and estimation', () => {
    const text = element.textContent ?? '';

    expect(text).toContain('EAM-42');
    expect(text).toContain('Add an issue card component');
    expect(text).toContain('1h 30m');
    expect(element.querySelector('issue-type-icon')?.textContent).toContain(
      'bug_report'
    );
    expect(element.querySelector('issue-priority-label')).not.toBeNull();
  });

  it('hides the priority when it is Normal', async () => {
    fixture.componentInstance.issue.set({ ...ISSUE, priority: 'NORMAL' });
    await fixture.whenStable();

    expect(element.querySelector('issue-priority-label')).toBeNull();
  });

  it('shows the assignee initial as avatar', () => {
    const avatar = element.querySelector('vx-avatar[role=img]');

    expect(avatar?.getAttribute('aria-label')).toBe('Marc Scheib');
    expect(avatar?.textContent?.trim()).toBe('M');
  });

  it('hides the avatar when the issue is not assigned', async () => {
    fixture.componentInstance.issue.set({ ...ISSUE, assignee: undefined });
    await fixture.whenStable();

    expect(element.querySelector('vx-avatar')).toBeNull();
  });

  it('hides the estimation when the issue is not estimated', async () => {
    fixture.componentInstance.issue.set({ ...ISSUE, estimation: undefined });
    await fixture.whenStable();

    expect(element.textContent).not.toContain('1h 30m');
  });

  it('links to the issue', () => {
    const links = element.querySelectorAll('a');

    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('/projects/eam/issues/EAM-42');
  });

  it('reports a plain click instead of navigating', () => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    element.querySelector('a')?.dispatchEvent(event);

    expect(fixture.componentInstance.opened).toHaveBeenCalledTimes(1);
    expect(event.defaultPrevented).toBe(true);
  });

  it.each(['ctrlKey', 'metaKey', 'shiftKey'])(
    'leaves a click with %s to the browser',
    key => {
      const event = new MouseEvent('click', { cancelable: true, [key]: true });
      element.querySelector('a')?.dispatchEvent(event);

      expect(fixture.componentInstance.opened).not.toHaveBeenCalled();
      expect(event.defaultPrevented).toBe(false);
    }
  );
});
