import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkipLink, SkipLinks } from './skip-links';

@Component({
  imports: [SkipLinks],
  template: `
    <vx-skip-links [links]="links()" />
    <header id="header" tabindex="-1">Header</header>
    <div id="content">Content</div>
    <button id="action" type="button">Action</button>
  `,
})
class TestHost {
  readonly links = signal<SkipLink[]>([
    { target: 'header', label: 'Skip to header' },
    { target: 'content', label: 'Skip to content' },
  ]);
}

describe('SkipLinks', () => {
  let fixture: ComponentFixture<TestHost>;
  let element: HTMLElement;

  const anchors = () =>
    Array.from(element.querySelectorAll<HTMLAnchorElement>('a.vx-skip-link'));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestHost],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    element = fixture.nativeElement;
    // focus() only works on elements attached to the document
    document.body.appendChild(element);
    fixture.detectChanges();
  });

  afterEach(() => {
    element.remove();
  });

  it('should render a labelled nav with one link per target', () => {
    const nav = element.querySelector('nav');

    expect(nav?.getAttribute('aria-label')).toBe('Skip links');
    expect(anchors().map(a => a.getAttribute('href'))).toEqual([
      '#header',
      '#content',
    ]);
    expect(anchors().map(a => a.textContent?.trim())).toEqual([
      'Skip to header',
      'Skip to content',
    ]);
  });

  it('should render nothing without links', () => {
    fixture.componentInstance.links.set([]);
    fixture.detectChanges();

    expect(element.querySelector('nav')).toBeNull();
  });

  it('should move focus to the target and prevent the navigation', () => {
    const event = new MouseEvent('click', { cancelable: true });
    anchors()[0].dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('header');
  });

  it('should make non-focusable targets programmatically focusable', () => {
    anchors()[1].click();

    const content = element.querySelector('#content');
    expect(content?.getAttribute('tabindex')).toBe('-1');
    expect(document.activeElement).toBe(content);
  });

  it('should not change the tabindex of focusable targets', () => {
    fixture.componentInstance.links.set([
      { target: 'action', label: 'Skip to action' },
    ]);
    fixture.detectChanges();

    anchors()[0].click();

    const action = element.querySelector('#action');
    expect(action?.hasAttribute('tabindex')).toBe(false);
    expect(document.activeElement).toBe(action);
  });

  it('should fall back to the native link when the target is missing', () => {
    fixture.componentInstance.links.set([
      { target: 'missing', label: 'Skip to missing' },
    ]);
    fixture.detectChanges();

    const event = new MouseEvent('click', { cancelable: true });
    anchors()[0].dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
  });
});
