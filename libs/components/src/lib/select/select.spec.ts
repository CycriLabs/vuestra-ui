import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@vuestra/core/i18n';
import { Label } from '../form-field/label';
import { Select } from './select';
import { SelectLabelDef } from './select-templates';

interface Fruit {
  id: number;
  name: string;
}

const FRUITS: Fruit[] = [
  { id: 1, name: 'Apple' },
  { id: 2, name: 'Banana' },
  { id: 3, name: 'Cherry' },
];

@Component({
  selector: 'vx-test-host',
  imports: [Label, Select, SelectLabelDef],
  template: `
    <label for="fruit" vxLabel>Fruit</label>
    <vx-select
      bindLabel="name"
      id="fruit"
      placeholder="Pick a fruit"
      [bindValue]="bindValue()"
      [disabled]="disabled()"
      [items]="items()"
      [multiple]="multiple()"
      [searchPlaceholder]="searchPlaceholder()"
      [searchable]="searchable()"
      [size]="size()"
      [(expanded)]="expanded"
      [(value)]="value"
      (selectedItems)="emitted.set($event)"
    >
      @if (customLabel()) {
        <ng-template let-item vxSelectLabel>
          <b class="custom-label">{{ item.name }}!</b>
        </ng-template>
      }
    </vx-select>
  `,
})
class TestHostComponent {
  readonly select = viewChild.required(Select);
  readonly items = signal<Fruit[]>(FRUITS);
  readonly bindValue = signal('');
  readonly multiple = signal(false);
  readonly searchable = signal(true);
  readonly searchPlaceholder = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly size = signal<'sm' | 'default' | 'lg'>('default');
  readonly customLabel = signal(false);
  readonly expanded = signal(false);
  readonly value = signal<unknown>(null);
  readonly emitted = signal<unknown>(undefined);
}

describe('Select', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  const trigger = () =>
    fixture.nativeElement.querySelector('[role="combobox"]') as HTMLElement;
  const options = () =>
    Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]')
    ) as HTMLElement[];
  const searchInput = () =>
    document.querySelector<HTMLInputElement>('input[aria-label="Search"]');

  async function open() {
    trigger().click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: { select: { search: 'Search…' } },
            de: { select: { search: 'Suchen…' } },
          },
          translocoConfig: {
            availableLangs: ['en', 'de'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
          },
          preloadLangs: true,
        }),
      ],
    });
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => fixture.destroy());

  it('shows the placeholder when empty', () => {
    expect(trigger().textContent).toContain('Pick a fruit');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('shows the search placeholder in the language of the UI', async () => {
    await open();
    expect(searchInput()?.placeholder).toBe('Search…');

    TestBed.inject(TranslocoService).setActiveLang('de');
    await fixture.whenStable();
    expect(searchInput()?.placeholder).toBe('Suchen…');
  });

  it('shows an own search placeholder unchanged', async () => {
    // also a key: the text is not translated again
    host.searchPlaceholder.set('select.search');
    await open();

    expect(searchInput()?.placeholder).toBe('select.search');
  });

  it('opens the popup with all options on click', async () => {
    await open();

    expect(host.expanded()).toBe(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(options().map(o => o.textContent?.trim())).toEqual([
      expect.stringContaining('Apple'),
      expect.stringContaining('Banana'),
      expect.stringContaining('Cherry'),
    ]);
  });

  it('selects an item and closes in single mode', async () => {
    await open();
    options()[1].click();
    await fixture.whenStable();

    expect(host.value()).toEqual(FRUITS[1]);
    expect(host.emitted()).toEqual(FRUITS[1]);
    expect(host.expanded()).toBe(false);
    expect(trigger().textContent).toContain('Banana');
  });

  it('writes the bound value when bindValue is set', async () => {
    host.bindValue.set('id');
    await fixture.whenStable();
    await open();
    options()[2].click();
    await fixture.whenStable();

    expect(host.value()).toBe(3);
    expect(trigger().textContent).toContain('Cherry');
  });

  it('displays a value that matches an item by id', async () => {
    host.value.set({ id: 2, name: 'Banana' });
    await fixture.whenStable();
    await open();

    expect(options()[1].getAttribute('aria-selected')).toBe('true');
  });

  it('toggles multiple items and keeps the popup open', async () => {
    host.multiple.set(true);
    await fixture.whenStable();
    await open();

    options()[0].click();
    await fixture.whenStable();
    options()[2].click();
    await fixture.whenStable();

    expect(host.value()).toEqual([FRUITS[0], FRUITS[2]]);
    expect(host.expanded()).toBe(true);

    options()[0].click();
    await fixture.whenStable();
    expect(host.value()).toEqual([FRUITS[2]]);
  });

  it('removes a chip in multiple mode', async () => {
    host.multiple.set(true);
    host.value.set([FRUITS[0], FRUITS[1]]);
    await fixture.whenStable();

    const remove = trigger().querySelector<HTMLButtonElement>(
      'button[aria-label="Remove Apple"]'
    );
    remove?.click();
    await fixture.whenStable();

    expect(host.value()).toEqual([FRUITS[1]]);
    expect(host.expanded()).toBe(false);
  });

  it('clears the value', async () => {
    host.value.set(FRUITS[0]);
    await fixture.whenStable();

    trigger()
      .querySelector<HTMLButtonElement>('button[aria-label="Clear"]')
      ?.click();
    await fixture.whenStable();

    expect(host.value()).toBeNull();
  });

  it('closes on Escape in the search and keeps the key from the page', async () => {
    const onWindow = vi.fn();
    window.addEventListener('keydown', onWindow);

    await open();
    searchInput()?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await fixture.whenStable();
    window.removeEventListener('keydown', onWindow);

    expect(host.expanded()).toBe(false);
    expect(onWindow).not.toHaveBeenCalled();
  });

  it('filters options by the search query', async () => {
    await open();
    const input = searchInput();
    if (!input) {
      throw new Error('search input not rendered');
    }

    input.value = 'an';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(options().map(o => o.textContent?.trim())).toEqual([
      expect.stringContaining('Banana'),
    ]);
  });

  describe('while searching', () => {
    async function type(query: string) {
      const input = searchInput();
      if (!input) {
        throw new Error('search input not rendered');
      }
      input.value = query;
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    }

    it('keeps the popup open and the value when the selection is filtered out', async () => {
      host.value.set(FRUITS[0]);
      await fixture.whenStable();
      await open();

      await type('ch');

      expect(host.expanded()).toBe(true);
      expect(host.value()).toEqual(FRUITS[0]);
      expect(host.emitted()).toBeUndefined();
    });

    it('keeps hidden selections when adding in multiple mode', async () => {
      host.multiple.set(true);
      host.value.set([FRUITS[0], FRUITS[2]]);
      await fixture.whenStable();
      await open();

      await type('ban');
      options()[0].click();
      await fixture.whenStable();

      expect(host.value()).toEqual([FRUITS[0], FRUITS[2], FRUITS[1]]);
    });

    it('keeps a value that is not part of the loaded items', async () => {
      host.bindValue.set('id');
      host.value.set(42);
      await fixture.whenStable();
      await open();
      await type('a');

      expect(host.value()).toBe(42);
      expect(host.expanded()).toBe(true);
    });
  });

  it('opens the popup when focused programmatically', async () => {
    host.select().focus();
    await fixture.whenStable();

    expect(document.activeElement).toBe(trigger());
    expect(host.expanded()).toBe(true);
  });

  it('does not open on focus when disabled', async () => {
    host.disabled.set(true);
    await fixture.whenStable();
    host.select().focus();
    await fixture.whenStable();

    expect(host.expanded()).toBe(false);
  });

  it('does not reopen after a selection', async () => {
    await open();
    options()[0].click();
    await fixture.whenStable();

    expect(host.expanded()).toBe(false);
  });

  it('opens the popup when its label is clicked', async () => {
    fixture.nativeElement.querySelector('label').click();
    await fixture.whenStable();

    expect(trigger().id).toBe('fruit');
    expect(host.expanded()).toBe(true);
  });

  it('does not open when disabled', async () => {
    host.disabled.set(true);
    await fixture.whenStable();
    await open();

    expect(host.expanded()).toBe(false);
    expect(trigger().getAttribute('aria-disabled')).toBe('true');
  });

  it.each([
    ['sm', 'min-h-8', 'px-2.5'],
    ['default', 'min-h-9', 'px-3'],
    ['lg', 'min-h-10', 'px-4'],
  ] as const)(
    'sizes the trigger for size %s',
    async (size, height, padding) => {
      host.size.set(size);
      await fixture.whenStable();

      expect(trigger().classList).toContain(height);
      expect(trigger().classList).toContain(padding);
    }
  );

  it('renders a custom label template', async () => {
    host.customLabel.set(true);
    host.value.set(FRUITS[0]);
    await fixture.whenStable();

    expect(trigger().querySelector('.custom-label')?.textContent).toBe(
      'Apple!'
    );
  });

  describe('non-searchable', () => {
    const press = async (key: string) => {
      trigger().dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true })
      );
      await fixture.whenStable();
    };

    beforeEach(async () => {
      host.searchable.set(false);
      await fixture.whenStable();
    });

    it('opens a listbox without a search field', async () => {
      await open();

      expect(searchInput()).toBeNull();
      expect(options()).toHaveLength(3);
      expect(trigger().getAttribute('aria-haspopup')).toBe('listbox');
    });

    it('selects an option on click and closes', async () => {
      await open();
      options()[2].click();
      await fixture.whenStable();

      expect(host.value()).toEqual(FRUITS[2]);
      expect(host.expanded()).toBe(false);
    });

    it('supports keyboard selection from the trigger', async () => {
      await press('ArrowDown');
      expect(host.expanded()).toBe(true);

      await press('ArrowDown');
      await press('Enter');

      expect(host.value()).toEqual(FRUITS[1]);
      expect(host.expanded()).toBe(false);
    });

    it('scrolls the active option into view while navigating', async () => {
      const scrolled: string[] = [];
      Element.prototype.scrollIntoView = vi.fn(function (this: Element) {
        scrolled.push(this.textContent?.trim() ?? '');
      });
      try {
        await press('ArrowDown');
        await press('ArrowDown');
        await press('ArrowDown');

        expect(scrolled).toEqual([
          expect.stringContaining('Apple'),
          expect.stringContaining('Banana'),
          expect.stringContaining('Cherry'),
        ]);
      } finally {
        delete (Element.prototype as Partial<Element>).scrollIntoView;
      }
    });

    it('closes on Escape', async () => {
      await open();
      await press('Escape');

      expect(host.expanded()).toBe(false);
    });
  });
});
