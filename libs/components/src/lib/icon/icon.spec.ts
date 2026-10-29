import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Icon } from './icon';

@Component({
  imports: [Icon],
  template: `
    <button aria-label="Delete" type="button">
      <vx-icon id="decorative">delete</vx-icon>
    </button>
    <vx-icon id="labelled" [label]="label()">bug_report</vx-icon>
  `,
})
class TestHost {
  readonly label = signal<string | null>('Bug');
}

describe('Icon', () => {
  const setup = () => {
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    return {
      fixture,
      decorative: element.querySelector('#decorative') as HTMLElement,
      labelled: element.querySelector('#labelled') as HTMLElement,
    };
  };

  it('hides a decorative icon from assistive technology', () => {
    const { decorative } = setup();

    expect(decorative.getAttribute('aria-hidden')).toBe('true');
    expect(decorative.hasAttribute('role')).toBe(false);
    expect(decorative.hasAttribute('aria-label')).toBe(false);
  });

  it('exposes a labelled icon as an image', () => {
    const { labelled } = setup();

    expect(labelled.hasAttribute('aria-hidden')).toBe(false);
    expect(labelled.getAttribute('role')).toBe('img');
    expect(labelled.getAttribute('aria-label')).toBe('Bug');
  });

  it('hides the icon again when the label is removed', () => {
    const { fixture, labelled } = setup();

    fixture.componentInstance.label.set(null);
    fixture.detectChanges();

    expect(labelled.getAttribute('aria-hidden')).toBe('true');
    expect(labelled.hasAttribute('role')).toBe(false);
  });
});
