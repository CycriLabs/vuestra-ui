import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FilterChip } from './filter-chip';

@Component({
  imports: [FilterChip],
  template: `<button vx-filter-chip [active]="active()">Type</button>`,
})
class TestHost {
  readonly active = signal(false);
}

describe('FilterChip', () => {
  async function create() {
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const button: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    return { fixture, button };
  }

  it('should show an unset filter as dashed pill with a plus', async () => {
    const { button } = await create();

    expect(button.type).toBe('button');
    expect(button.classList).toContain('border-dashed');
    expect(button.querySelector('vx-icon')?.textContent?.trim()).toBe('add');
    expect(button.textContent).toContain('Type');
  });

  it('should fill an active filter', async () => {
    const { fixture, button } = await create();

    fixture.componentInstance.active.set(true);
    await fixture.whenStable();

    expect(button.classList).toContain('bg-secondary');
    expect(button.classList).not.toContain('border-dashed');
    expect(button.querySelector('vx-icon')?.textContent?.trim()).toBe(
      'expand_more'
    );
  });
});
