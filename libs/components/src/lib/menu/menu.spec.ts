import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MenuImports } from './public_api';

@Component({
  imports: [MenuImports],
  template: `
    <button [eamxMenuTrigger]="actions">Actions</button>
    <eamx-menu #actions="ngMenu" (itemSelected)="selected.set($event)">
      <eamx-menu-label>File</eamx-menu-label>
      <div eamxMenuItem value="edit">Edit</div>
      <div eamxMenuItem value="share" [submenu]="share">Share</div>
      <eamx-menu-separator />
      <div eamxMenuItem value="delete" variant="destructive">Delete</div>
    </eamx-menu>
    <eamx-menu #share="ngMenu">
      <div eamxMenuItem value="mail">Mail</div>
      <div eamxMenuItem value="link">Link</div>
    </eamx-menu>
  `,
})
class MenuHost {
  readonly selected = signal<string | null>(null);
}

const nativeFocus = HTMLElement.prototype.focus;

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;

describe('UIMenu', () => {
  let fixture: ComponentFixture<MenuHost>;
  let trigger: HTMLButtonElement;

  beforeEach(async () => {
    // jsdom has no layout, so mimic browsers ignoring focus on hidden elements.
    vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
      this: HTMLElement,
      options?: FocusOptions
    ) {
      if (!this.closest('.hidden')) {
        nativeFocus.call(this, options);
      }
    });

    fixture = TestBed.createComponent(MenuHost);
    await fixture.whenStable();
    trigger = fixture.nativeElement.querySelector('button');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function menus(): HTMLElement[] {
    return Array.from(
      document.querySelectorAll('.cdk-overlay-pane > eamx-menu')
    );
  }

  function item(label: string): HTMLElement {
    const items = Array.from(
      document.querySelectorAll<HTMLElement>('[role="menuitem"]')
    );
    const match = items.find(element => element.textContent?.includes(label));
    if (!match) {
      throw new Error(`No menu item "${label}"`);
    }
    return match;
  }

  function keydown(target: HTMLElement, key: string) {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    );
  }

  it('wires the trigger to the menu', () => {
    const menu = fixture.nativeElement.querySelector('eamx-menu');
    expect(menu.getAttribute('role')).toBe('menu');
    expect(trigger.getAttribute('aria-haspopup')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps the menu hidden until opened', () => {
    const menu = fixture.nativeElement.querySelector('eamx-menu');
    expect(menu.classList).toContain('hidden');
    expect(menus()).toHaveLength(0);
  });

  it('opens in an overlay on click and focuses the first item', async () => {
    trigger.click();
    await fixture.whenStable();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(menus()).toHaveLength(1);
    expect(menus()[0].classList).not.toContain('hidden');
    expect(document.activeElement).toBe(item('Edit'));
  });

  it('opens with ArrowUp focusing the last item', async () => {
    trigger.focus();
    keydown(trigger, 'ArrowUp');
    await fixture.whenStable();

    expect(document.activeElement).toBe(item('Delete'));
  });

  it('emits the value and closes when an item is selected', async () => {
    trigger.click();
    await fixture.whenStable();

    item('Edit').click();
    await fixture.whenStable();

    expect(fixture.componentInstance.selected()).toBe('edit');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    trigger.click();
    await fixture.whenStable();

    keydown(item('Edit'), 'Escape');
    await fixture.whenStable();

    expect(menus()).toHaveLength(0);
    expect(document.activeElement).toBe(trigger);
  });

  it('opens a submenu with ArrowRight and selects from it', async () => {
    trigger.click();
    await fixture.whenStable();

    keydown(item('Edit'), 'ArrowDown');
    await fixture.whenStable();
    const share = item('Share');
    expect(document.activeElement).toBe(share);
    expect(share.getAttribute('aria-haspopup')).toBe('true');
    expect(share.querySelector('eamx-icon')).toBeTruthy();

    keydown(share, 'ArrowRight');
    await fixture.whenStable();
    expect(share.getAttribute('aria-expanded')).toBe('true');
    expect(menus()).toHaveLength(2);
    expect(menus()[0].contains(menus()[1])).toBe(true);
    expect(document.activeElement).toBe(item('Mail'));

    keydown(item('Mail'), 'Enter');
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toBe('mail');
    expect(menus()).toHaveLength(0);
  });

  it('jumps to items by their label when typing', async () => {
    trigger.click();
    await fixture.whenStable();

    keydown(item('Edit'), 'd');
    await fixture.whenStable();

    expect(document.activeElement).toBe(item('Delete'));
  });

  it('marks destructive items', () => {
    expect(item('Delete').getAttribute('data-variant')).toBe('destructive');
  });
});
