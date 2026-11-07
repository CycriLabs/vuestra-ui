import { TestBed } from '@angular/core/testing';
import { provideL10n } from '@vuestra/core/l10n';
import { PropertyDefinition } from '@vuestra/properties/api';
import { propertiesI18n } from '../testing/properties-i18n';
import { PropertyList } from './property-list';

const DEFINITIONS: PropertyDefinition[] = [
  { key: 'monitor', name: 'Monitor', type: 'CHECKBOX' },
  { key: 'size', name: 'Screen size', type: 'NUMBER', unit: 'inch' },
  {
    key: 'docking',
    name: 'Docking',
    type: 'MULTI_SELECT',
    options: [
      { value: 'usb-c', label: 'USB-C' },
      { value: 'hdmi', label: 'HDMI' },
    ],
  },
  { key: 'wiki', name: 'Wiki', type: 'URL' },
  { key: 'note', name: 'Note', type: 'TEXT' },
];

describe('PropertyList', () => {
  async function render(values: Record<string, unknown>, hideEmpty = false) {
    TestBed.configureTestingModule({
      imports: [propertiesI18n()],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    const fixture = TestBed.createComponent(PropertyList);
    fixture.componentRef.setInput('definitions', DEFINITIONS);
    fixture.componentRef.setInput('values', values);
    fixture.componentRef.setInput('hideEmpty', hideEmpty);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    return Array.from(element.querySelectorAll('property-field')).map(field =>
      field.textContent?.replace(/\s+/g, ' ').trim()
    );
  }

  it('shows every property with its value', async () => {
    expect(
      await render({
        monitor: true,
        size: 27,
        docking: ['hdmi', 'usb-c'],
        wiki: 'https://example.com',
        unknown: 'ignored',
      })
    ).toEqual([
      'Monitor Yes',
      'Screen size 27 inch',
      'Docking USB-C, HDMI',
      'Wiki https://example.com',
      'Note —',
    ]);
  });

  it('can leave out properties without value', async () => {
    expect(await render({ monitor: false, size: 24 }, true)).toEqual([
      'Screen size 24 inch',
    ]);
  });

  it('links URLs', async () => {
    TestBed.configureTestingModule({
      imports: [propertiesI18n()],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    const fixture = TestBed.createComponent(PropertyList);
    fixture.componentRef.setInput('definitions', DEFINITIONS);
    fixture.componentRef.setInput('values', { wiki: 'https://example.com' });
    await fixture.whenStable();

    const link: HTMLAnchorElement =
      fixture.nativeElement.querySelector('a[href]');
    expect(link.href).toBe('https://example.com/');
    expect(link.target).toBe('_blank');
  });
});
