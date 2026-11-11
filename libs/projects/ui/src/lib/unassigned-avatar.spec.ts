import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideUiTesting } from './testing';
import { UnassignedAvatar } from './unassigned-avatar';

@Component({
  imports: [UnassignedAvatar],
  template: `<unassigned-avatar [size]="size()" />`,
})
class TestHost {
  readonly size = signal<'s' | 'm'>('m');
}

describe('UnassignedAvatar', () => {
  it('is a dashed circle labelled unassigned in the avatar size', async () => {
    TestBed.configureTestingModule(provideUiTesting());
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const avatar = (fixture.nativeElement as HTMLElement).querySelector(
      '[role=img]'
    );

    expect(avatar?.getAttribute('aria-label')).toBe('Unassigned');
    expect(avatar?.getAttribute('title')).toBe('Unassigned');
    expect(avatar?.classList).not.toContain('unassigned-avatar-s');

    fixture.componentInstance.size.set('s');
    await fixture.whenStable();
    expect(avatar?.classList).toContain('unassigned-avatar-s');
  });
});
