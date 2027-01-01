import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SidePanel, SidePanelPosition } from './side-panel';

@Component({
  imports: [SidePanel],
  template: `
    <vx-side-panel opened [docked]="docked()" [position]="position()">
      <p>Content</p>
    </vx-side-panel>
  `,
})
class TestHost {
  readonly position = signal<SidePanelPosition>('left');
  readonly docked = signal(false);
}

describe('SidePanel', () => {
  // The resizer is the first flex item, so a reversed direction puts it behind
  // the content.
  it.each<[SidePanelPosition, string, string]>([
    ['left', 'after', 'flex-row-reverse'],
    ['right', 'before', 'flex-row'],
    ['top', 'after', 'flex-col-reverse'],
    ['bottom', 'before', 'flex-col'],
  ])(
    'places the resizer of a %s panel %s the scrolling content',
    async (position, _, direction) => {
      const fixture = TestBed.createComponent(TestHost);
      fixture.componentInstance.position.set(position);
      await fixture.whenStable();

      const element: HTMLElement = fixture.nativeElement;
      const container = element.querySelector('.side-panel-container');
      const [resizer, content] = Array.from(container?.children ?? []);

      expect(container?.children).toHaveLength(2);
      expect(resizer.classList).toContain('resizer');
      expect(content.classList).toContain('overflow-auto');
      expect(content.textContent).toContain('Content');
      expect(
        Array.from(container?.classList ?? []).filter(name =>
          /^flex-(row|col)/.test(name)
        )
      ).toEqual([direction]);
    }
  );

  it('takes its own space beside the content when docked', async () => {
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const panel: HTMLElement =
      fixture.nativeElement.querySelector('vx-side-panel');
    const container = panel.querySelector('.side-panel-container');
    expect(panel.style.display).toBe('');
    expect(container?.classList).not.toContain('docked');

    fixture.componentInstance.docked.set(true);
    await fixture.whenStable();
    expect(panel.style.display).toBe('contents');
    expect(container?.classList).toContain('docked');
  });
});
