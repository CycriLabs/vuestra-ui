import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { FilterChipMenu, FilterOption } from './filter-chip-menu';

@Component({
  imports: [FilterChipMenu],
  template: `
    <vx-filter-chip-menu
      label="Type"
      [multiple]="multiple()"
      [options]="options"
      [(selected)]="selected"
    />
  `,
})
class TestHost {
  readonly options: FilterOption<string>[] = [
    { value: 'BUG', label: 'Bug', group: 'Work' },
    { value: 'STORY', label: 'Story', group: 'Work' },
    { value: 'EPIC', label: 'Epic' },
  ];
  readonly selected = signal<readonly string[]>([]);
  readonly multiple = signal(true);
}

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;

describe('FilterChipMenu', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { filterChip: { clear: 'Clear filter' } } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const chip: HTMLButtonElement =
      fixture.nativeElement.querySelector('button');
    return { fixture, chip };
  }

  function item(label: string): HTMLElement {
    const match = Array.from(
      document.querySelectorAll<HTMLElement>('[vxMenuItem], [vxmenuitem]')
    ).find(element => element.textContent?.includes(label));
    if (!match) {
      throw new Error(`No menu item "${label}"`);
    }
    return match;
  }

  async function choose(
    fixture: { whenStable(): Promise<unknown> },
    chip: HTMLElement,
    label: string
  ) {
    chip.click();
    await fixture.whenStable();
    item(label).click();
    await fixture.whenStable();
  }

  it('shows the filter name as unset chip', async () => {
    const { chip } = await create();

    expect(chip.textContent?.trim()).toContain('Type');
    expect(chip.classList).toContain('border-dashed');
  });

  it('toggles options and sums them up in the chip', async () => {
    const { fixture, chip } = await create();

    await choose(fixture, chip, 'Story');
    expect(fixture.componentInstance.selected()).toEqual(['STORY']);
    expect(chip.textContent).toContain('Story');

    await choose(fixture, chip, 'Epic');
    expect(fixture.componentInstance.selected()).toEqual(['STORY', 'EPIC']);
    expect(chip.textContent).toContain('Story +1');

    await choose(fixture, chip, 'Story');
    expect(fixture.componentInstance.selected()).toEqual(['EPIC']);
  });

  it('lists the options under their group and clears the filter', async () => {
    const { fixture, chip } = await create();
    fixture.componentInstance.selected.set(['BUG']);
    await fixture.whenStable();

    chip.click();
    await fixture.whenStable();
    expect(document.body.textContent).toContain('Work');
    expect(item('Bug').getAttribute('aria-checked')).toBe('true');

    item('Clear filter').click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual([]);
  });

  it('replaces the selected option in the single selection', async () => {
    const { fixture, chip } = await create();
    fixture.componentInstance.multiple.set(false);
    await fixture.whenStable();

    await choose(fixture, chip, 'Story');
    expect(item('Story').getAttribute('role')).toBe('menuitemradio');
    await choose(fixture, chip, 'Epic');
    expect(fixture.componentInstance.selected()).toEqual(['EPIC']);

    await choose(fixture, chip, 'Epic');
    expect(fixture.componentInstance.selected()).toEqual([]);
  });
});
