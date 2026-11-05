import { InteractivityChecker } from '@angular/cdk/a11y';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WINDOW } from '@vuestra/core/common';
import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from './sidebar';

@Component({
  imports: [Sidebar, SidebarInset, SidebarProvider, SidebarTrigger],
  template: `
    <vx-sidebar-provider mobileBreakpoint="992" [(open)]="open">
      <button id="trigger" type="button" vxSidebarTrigger>Toggle</button>
      <vx-sidebar>
        <a href="#" id="link">Link</a>
      </vx-sidebar>
      <vx-sidebar-inset>Content</vx-sidebar-inset>
    </vx-sidebar-provider>
  `,
})
class TestHost {
  readonly open = signal(true);
}

class FakeMediaQueryList {
  private readonly listeners = new Set<(event: { matches: boolean }) => void>();

  constructor(
    readonly media: string,
    public matches: boolean
  ) {}

  addEventListener(_: string, listener: (event: { matches: boolean }) => void) {
    this.listeners.add(listener);
  }

  removeEventListener(
    _: string,
    listener: (event: { matches: boolean }) => void
  ) {
    this.listeners.delete(listener);
  }

  change(matches: boolean) {
    this.matches = matches;
    this.listeners.forEach(listener => listener({ matches }));
  }
}

describe('Sidebar', () => {
  let fixture: ComponentFixture<TestHost>;
  let element: HTMLElement;
  let mediaQuery: FakeMediaQueryList | undefined;

  const trigger = () => element.querySelector('#trigger') as HTMLButtonElement;
  const sidebar = () => element.querySelector('vx-sidebar') as HTMLElement;
  const panel = () => element.querySelector('.vx-sidebar-panel') as HTMLElement;
  const backdrop = () =>
    element.querySelector<HTMLElement>('.vx-sidebar-backdrop');

  async function setup(mobile: boolean) {
    await TestBed.configureTestingModule({
      imports: [TestHost],
      providers: [
        // jsdom has no layout, so the default checker sees nothing as visible
        {
          provide: InteractivityChecker,
          useValue: {
            isFocusable: (el: HTMLElement) => el.tabIndex >= 0,
            isTabbable: (el: HTMLElement) => el.tabIndex >= 0,
          },
        },
        {
          provide: WINDOW,
          useValue: {
            matchMedia: (media: string) =>
              (mediaQuery = new FakeMediaQueryList(media, mobile)),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHost);
    element = fixture.nativeElement;
    // focus() only works on elements attached to the document
    document.body.appendChild(element);
    await fixture.whenStable();
  }

  afterEach(() => {
    element.remove();
  });

  describe('docked', () => {
    beforeEach(() => setup(false));

    it('should watch the mobile breakpoint', () => {
      expect(mediaQuery?.media).toBe('(width < 992px)');
    });

    it('should render the docked sidebar expanded without backdrop', () => {
      expect(sidebar().classList).not.toContain('vx-sidebar-collapsed');
      expect(sidebar().classList).not.toContain('vx-sidebar-mobile');
      expect(backdrop()).toBeNull();
      expect(panel().getAttribute('role')).toBeNull();
    });

    it('should link the trigger to the sidebar', () => {
      expect(trigger().getAttribute('aria-controls')).toBe(panel().id);
      expect(trigger().getAttribute('aria-expanded')).toBe('true');
    });

    it('should toggle the open model on trigger click', async () => {
      trigger().click();
      await fixture.whenStable();

      expect(fixture.componentInstance.open()).toBe(false);
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
      expect(sidebar().classList).toContain('vx-sidebar-collapsed');
    });

    it('should switch to off-canvas mode below the breakpoint', async () => {
      mediaQuery?.change(true);
      await fixture.whenStable();

      expect(sidebar().classList).toContain('vx-sidebar-mobile');
      // the mobile panel has its own state and starts closed
      expect(sidebar().classList).toContain('vx-sidebar-collapsed');
      expect(fixture.componentInstance.open()).toBe(true);
    });
  });

  describe('off-canvas', () => {
    beforeEach(() => setup(true));

    async function openSidebar() {
      trigger().focus();
      trigger().click();
      await fixture.whenStable();
    }

    it('should start collapsed', () => {
      expect(sidebar().classList).toContain('vx-sidebar-collapsed');
      expect(trigger().getAttribute('aria-expanded')).toBe('false');
    });

    it('should open as modal dialog and move focus into it', async () => {
      await openSidebar();

      expect(panel().getAttribute('role')).toBe('dialog');
      expect(panel().getAttribute('aria-modal')).toBe('true');
      expect(backdrop()?.classList).toContain('vx-sidebar-backdrop-visible');
      // the docked state is untouched
      expect(fixture.componentInstance.open()).toBe(true);
      await vi.waitFor(() => expect(document.activeElement?.id).toBe('link'));
    });

    it('should close on Escape and restore focus to the trigger', async () => {
      await openSidebar();
      await vi.waitFor(() => expect(document.activeElement?.id).toBe('link'));

      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
      );
      await fixture.whenStable();

      expect(sidebar().classList).toContain('vx-sidebar-collapsed');
      expect(document.activeElement).toBe(trigger());
    });

    it('should close on backdrop click', async () => {
      await openSidebar();

      backdrop()?.click();
      await fixture.whenStable();

      expect(sidebar().classList).toContain('vx-sidebar-collapsed');
      expect(panel().getAttribute('role')).toBeNull();
    });
  });
});
