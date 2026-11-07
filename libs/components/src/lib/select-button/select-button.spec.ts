import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField } from '@angular/forms/signals';
import { SelectButton, SelectButtonOption } from './select-button';

interface View {
  id: string;
  name: string;
  icon: string;
  locked?: boolean;
}

@Component({
  imports: [FormField, SelectButton, SelectButtonOption],
  template: `
    <vx-select-button
      aria-label="View"
      bindDisabled="locked"
      bindIcon="icon"
      bindValue="id"
      id="items"
      [disabled]="disabled()"
      [iconOnly]="iconOnly()"
      [items]="views"
      [(value)]="view"
    />
    <vx-select-button
      aria-label="Destination"
      id="projected"
      [(value)]="destination"
    >
      <vx-select-button-option value="inbox">Inbox</vx-select-button-option>
      <vx-select-button-option value="scratch">Scratch</vx-select-button-option>
      <vx-select-button-option value="append">Append</vx-select-button-option>
    </vx-select-button>
    <vx-select-button
      aria-label="Season"
      id="form"
      [formField]="form.season"
      [items]="seasons"
    />
  `,
})
class Host {
  readonly views: View[] = [
    { id: 'list', name: 'List', icon: 'list' },
    { id: 'board', name: 'Board', icon: 'view_kanban', locked: true },
    { id: 'grid', name: 'Grid', icon: 'grid_view' },
  ];
  readonly seasons = ['Winter', 'Summer'];
  readonly view = signal<string | null>('list');
  readonly destination = signal<string | null>(null);
  readonly disabled = signal(false);
  readonly iconOnly = signal(false);
  readonly model = signal({ season: 'Winter' });
  readonly form = form(this.model);
}

describe('SelectButton', () => {
  async function create() {
    const fixture = TestBed.createComponent(Host);
    const element: HTMLElement = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
    const options = (group: string): HTMLElement[] =>
      Array.from(element.querySelectorAll(`#${group} [role="radio"]`));
    const press = async (target: HTMLElement, key: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      );
      await fixture.whenStable();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      element,
      options,
      press,
    };
  }

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should render the items as a radio group', async () => {
    const { element, options } = await create();

    expect(element.querySelector('#items')?.getAttribute('role')).toBe(
      'radiogroup'
    );
    expect(options('items').map(o => o.textContent?.trim())).toEqual([
      'list List',
      'view_kanban Board',
      'grid_view Grid',
    ]);
    expect(options('items').map(o => o.getAttribute('aria-checked'))).toEqual([
      'true',
      'false',
      'false',
    ]);
    expect(options('items')[1].getAttribute('aria-disabled')).toBe('true');
  });

  it('should select an option on click', async () => {
    const { fixture, host, options } = await create();

    options('items')[2].click();
    await fixture.whenStable();

    expect(host.view()).toBe('grid');
    expect(options('items')[2].getAttribute('aria-checked')).toBe('true');
  });

  it('should not select a disabled option', async () => {
    const { fixture, host, options } = await create();

    options('items')[1].click();
    await fixture.whenStable();

    expect(host.view()).toBe('list');
  });

  it('should not select anything while disabled', async () => {
    const { fixture, host, options } = await create();
    host.disabled.set(true);
    await fixture.whenStable();

    options('items')[2].click();
    await fixture.whenStable();

    expect(host.view()).toBe('list');
    expect(options('items').map(o => o.tabIndex)).toEqual([-1, -1, -1]);
  });

  it('should keep only the selected option in the tab order', async () => {
    const { fixture, host, options } = await create();

    expect(options('items').map(o => o.tabIndex)).toEqual([0, -1, -1]);

    host.view.set('grid');
    await fixture.whenStable();

    expect(options('items').map(o => o.tabIndex)).toEqual([-1, -1, 0]);
  });

  it('should make the first option tabbable without a selection', async () => {
    const { options } = await create();

    expect(options('projected').map(o => o.tabIndex)).toEqual([0, -1, -1]);
  });

  it('should move the selection with the arrow keys, skipping disabled options', async () => {
    const { host, options, press } = await create();
    const [list] = options('items');

    await press(list, 'ArrowRight');

    expect(host.view()).toBe('grid');
    expect(document.activeElement).toBe(options('items')[2]);

    await press(options('items')[2], 'ArrowDown');

    expect(host.view()).toBe('list');

    await press(list, 'ArrowLeft');

    expect(host.view()).toBe('grid');
  });

  it('should mirror the horizontal arrow keys right to left', async () => {
    const { element, host, options, press } = await create();
    element.setAttribute('dir', 'rtl');

    await press(options('projected')[0], 'ArrowLeft');

    expect(host.destination()).toBe('scratch');
  });

  it('should jump to the ends with Home and End', async () => {
    const { host, options, press } = await create();

    await press(options('projected')[0], 'End');

    expect(host.destination()).toBe('append');

    await press(options('projected')[2], 'Home');

    expect(host.destination()).toBe('inbox');
  });

  it('should select the focused option with Space', async () => {
    const { host, options, press } = await create();

    await press(options('projected')[0], ' ');

    expect(host.destination()).toBe('inbox');
  });

  it('should show only icons with their labels as accessible names', async () => {
    const { fixture, host, options } = await create();
    host.iconOnly.set(true);
    await fixture.whenStable();

    const [list] = options('items');
    expect(list.textContent?.trim()).toBe('list');
    expect(list.getAttribute('aria-label')).toBe('List');
    expect(list.getAttribute('title')).toBe('List');
  });

  it('should work with signal forms', async () => {
    const { fixture, host, options, element } = await create();

    expect(options('form')[0].getAttribute('aria-checked')).toBe('true');

    options('form')[1].click();
    await fixture.whenStable();

    expect(host.model().season).toBe('Summer');
    expect(host.form.season().touched()).toBe(false);

    options('form')[1].dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: element })
    );
    await fixture.whenStable();

    expect(host.form.season().touched()).toBe(true);

    host.model.set({ season: 'Winter' });
    await fixture.whenStable();

    expect(options('form')[0].getAttribute('aria-checked')).toBe('true');
  });
});

@Component({
  imports: [FormField, SelectButton],
  template: `
    <vx-select-button
      aria-label="Days"
      id="days"
      multiple
      [items]="days"
      [(value)]="selected"
    />
    <vx-select-button
      aria-label="Form days"
      id="form-days"
      multiple
      [formField]="form.days"
      [items]="days"
    />
  `,
})
class MultipleHost {
  readonly days = ['Mon', 'Tue', 'Wed'];
  readonly selected = signal<string[] | null>(['Wed']);
  readonly model = signal({ days: ['Mon'] });
  readonly form = form(this.model);
}

describe('SelectButton multiple', () => {
  async function create() {
    const fixture = TestBed.createComponent(MultipleHost);
    const element: HTMLElement = fixture.nativeElement;
    document.body.appendChild(element);
    await fixture.whenStable();
    const options = (group: string): HTMLElement[] =>
      Array.from(element.querySelectorAll(`#${group} [role="checkbox"]`));
    const press = async (target: HTMLElement, key: string) => {
      target.dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
      );
      await fixture.whenStable();
    };
    return {
      fixture,
      host: fixture.componentInstance,
      element,
      options,
      press,
    };
  }

  it('should render the items as a group of checkboxes', async () => {
    const { element, options } = await create();

    expect(element.querySelector('#days')?.getAttribute('role')).toBe('group');
    expect(
      options('days').map(option => option.getAttribute('aria-checked'))
    ).toEqual(['false', 'false', 'true']);
  });

  it('should toggle options on click, in the order of the options', async () => {
    const { fixture, host, options } = await create();

    options('days')[0].click();
    await fixture.whenStable();
    expect(host.selected()).toEqual(['Mon', 'Wed']);

    options('days')[2].click();
    await fixture.whenStable();
    expect(host.selected()).toEqual(['Mon']);
  });

  it('should move the focus with the arrow keys and toggle with Space', async () => {
    const { host, options, press } = await create();

    await press(options('days')[2], 'ArrowRight');
    expect(document.activeElement).toBe(options('days')[0]);
    expect(host.selected()).toEqual(['Wed']);

    await press(options('days')[0], ' ');
    expect(host.selected()).toEqual(['Mon', 'Wed']);
  });

  it('should work with signal forms', async () => {
    const { fixture, host, options } = await create();

    expect(options('form-days')[0].getAttribute('aria-checked')).toBe('true');
    options('form-days')[1].click();
    await fixture.whenStable();

    expect(host.model().days).toEqual(['Mon', 'Tue']);
  });
});
