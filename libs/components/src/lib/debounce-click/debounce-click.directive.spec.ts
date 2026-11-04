import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DebounceClickDirective } from './debounce-click.directive';

@Component({
  imports: [DebounceClickDirective],
  template: `
    <button
      type="button"
      vxDebounceClick
      [debounceTime]="100"
      (debounceClick)="clicks = clicks + 1"
    >
      Save
    </button>
  `,
})
class Host {
  clicks = 0;
}

describe('DebounceClickDirective', () => {
  afterEach(() => vi.useRealTimers());

  it('emits once after the clicks pause for the given time', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    vi.useFakeTimers();
    const button = fixture.nativeElement.querySelector('button');

    button.click();
    vi.advanceTimersByTime(60);
    button.click();
    vi.advanceTimersByTime(60);
    expect(fixture.componentInstance.clicks).toBe(0);

    vi.advanceTimersByTime(40);
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
