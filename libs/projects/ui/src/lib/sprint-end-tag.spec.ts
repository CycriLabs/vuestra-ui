import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SprintEndTag } from './sprint-end-tag';
import { provideUiTesting, text } from './testing';

@Component({
  imports: [SprintEndTag],
  template: `<sprint-end-tag [remainingDays]="daysLeft()" />`,
})
class TestHost {
  readonly daysLeft = signal<number | null>(5);
}

describe('SprintEndTag', () => {
  it.each([
    [5, '5 days left', false],
    [1, 'Last day', false],
    [0, 'Ended yesterday', true],
    [-2, 'Ended 3 days ago', true],
  ] as const)('tells %s days left as "%s"', async (days, label, error) => {
    TestBed.configureTestingModule(provideUiTesting());
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.daysLeft.set(days);
    await fixture.whenStable();

    const tag = (fixture.nativeElement as HTMLElement).querySelector(
      'sprint-end-tag vx-tag'
    );
    expect(text(tag)).toBe(label);
    expect(tag?.className.includes('tag-error')).toBe(error);
  });

  it('is empty without an end date', async () => {
    TestBed.configureTestingModule(provideUiTesting());
    const fixture = TestBed.createComponent(TestHost);
    fixture.componentInstance.daysLeft.set(null);
    await fixture.whenStable();

    expect(
      (fixture.nativeElement as HTMLElement).querySelector('vx-tag')
    ).toBeNull();
  });
});
