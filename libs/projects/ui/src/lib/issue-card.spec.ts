import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { formatEstimation, IssueCard, IssueCardModel } from './issue-card';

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
  template: `
    <issue-card [issue]="issue()" />
  `,
})
class TestHost {
  readonly issue = signal<IssueCardModel>(ISSUE);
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
    await TestBed.configureTestingModule({
      imports: [TestHost, TranslocoTestingModule.forRoot({})],
      providers: [provideRouter([])],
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
    expect(element.querySelector('issue-priority-tag vx-tag')).not.toBeNull();
  });

  it('shows the assignee initial as avatar', () => {
    const avatar = element.querySelector('vx-avatar');

    expect(avatar?.getAttribute('title')).toBe('Marc Scheib');
    expect(avatar?.textContent?.trim()).toBe('M');
  });

  it('shows the assignee image as avatar', async () => {
    fixture.componentInstance.issue.set({
      ...ISSUE,
      assignee: { name: 'Marc Scheib', image: 'https://example.com/ms.png' },
    });
    await fixture.whenStable();

    const image = element.querySelector('vx-avatar img');

    expect(image?.getAttribute('src')).toBe('https://example.com/ms.png');
    expect(image?.getAttribute('alt')).toBe('Marc Scheib');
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
    const link = element.querySelector('a');

    expect(link?.getAttribute('href')).toBe('/projects/eam/issues/EAM-42');
  });

  it('opens the issue on click', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    element.querySelector('a')?.click();

    expect(navigate).toHaveBeenCalledWith(
      router.createUrlTree(['/projects', 'eam', 'issues', 'EAM-42']),
      expect.anything()
    );
  });
});
