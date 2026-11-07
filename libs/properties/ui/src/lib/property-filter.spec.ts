import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideL10n } from '@vuestra/core/l10n';
import { PropertyDefinition, PropertyFilters } from '@vuestra/properties/api';
import { propertiesI18n } from '../testing/properties-i18n';
import { PropertyFilter } from './property-filter';

const DEFINITIONS: PropertyDefinition[] = [
  { key: 'monitor', name: 'Monitor', type: 'CHECKBOX' },
  { key: 'size', name: 'Screen size', type: 'NUMBER', unit: 'inch' },
  { key: 'note', name: 'Note', type: 'TEXT' },
  { key: 'color', name: 'Color', type: 'COLOR' },
];

@Component({
  imports: [PropertyFilter],
  template: `<property-filter
    [definitions]="definitions"
    [(filters)]="filters"
  />`,
})
class Host {
  readonly definitions = DEFINITIONS;
  readonly filters = signal<PropertyFilters>({});
}

describe('PropertyFilter', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [Host, propertiesI18n()],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  const element = (): HTMLElement => fixture.nativeElement;

  const search = () =>
    element().querySelector('input[type="search"]') as HTMLInputElement;

  function type(input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('shows a control per filterable property', () => {
    expect(
      element().querySelectorAll('[data-test="property-filter"]').length
    ).toBe(3);
    expect(element().textContent).toContain('Only with Monitor');
    expect(element().textContent).toContain('Screen size');
    expect(element().textContent).not.toContain('Color');
  });

  it('encodes the filters', async () => {
    element()
      .querySelector<HTMLInputElement>('vx-checkbox input[type="checkbox"]')
      ?.click();
    const [from] = Array.from(
      element().querySelectorAll<HTMLInputElement>('input[type="number"]')
    );
    type(from, '24');
    type(search(), 'window');
    await fixture.whenStable();

    expect(host.filters()).toEqual({
      monitor: 'true',
      size: '24..',
      note: 'window',
    });
  });

  it('removes emptied filters and resets all', async () => {
    host.filters.set({ size: '24..', note: 'window' });
    await fixture.whenStable();
    const [from] = Array.from(
      element().querySelectorAll<HTMLInputElement>('input[type="number"]')
    );
    expect(from.value).toBe('24');

    type(from, '');
    await fixture.whenStable();
    expect(host.filters()).toEqual({ note: 'window' });

    element()
      .querySelector<HTMLButtonElement>('[data-test="reset-property-filters"]')
      ?.click();
    await fixture.whenStable();
    expect(host.filters()).toEqual({});
  });
});
