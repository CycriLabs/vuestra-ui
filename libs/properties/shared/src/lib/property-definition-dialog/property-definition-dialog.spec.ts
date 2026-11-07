import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideL10n } from '@vuestra/core/l10n';
import { PropertyDefinition } from '@vuestra/properties/api';
import { propertiesI18n } from '@vuestra/properties/ui';
import {
  PropertyDefinitionDialog,
  PropertyDefinitionDialogData,
} from './property-definition-dialog';

const MONITOR: PropertyDefinition = {
  key: 'monitor',
  name: 'Monitor',
  type: 'CHECKBOX',
  required: false,
  position: 0,
};

describe('PropertyDefinitionDialog', () => {
  let fixture: ComponentFixture<PropertyDefinitionDialog>;
  let element: HTMLElement;
  let close: ReturnType<typeof vi.fn>;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const input = (id: string) =>
    element.querySelector<HTMLInputElement>(`#property-definition-${id}`);

  async function create(data: PropertyDefinitionDialogData) {
    close = vi.fn();
    await TestBed.configureTestingModule({
      imports: [PropertyDefinitionDialog, propertiesI18n()],
      providers: [
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PropertyDefinitionDialog);
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  async function submit() {
    element
      .querySelector('form')
      ?.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  }

  it('creates a definition of the first given type', async () => {
    await create({ types: ['NUMBER', 'CHECKBOX'] });
    expect(text()).toContain('Add Property');

    const name = input('name');
    if (name) {
      name.value = ' Size ';
      name.dispatchEvent(new Event('input'));
    }
    await submit();

    expect(close).toHaveBeenCalledWith({
      name: 'Size',
      type: 'NUMBER',
      required: false,
    });
  });

  it('requires a name', async () => {
    await create({});

    await submit();

    expect(close).not.toHaveBeenCalled();
  });

  it('edits a definition and hides the required switch if not requirable', async () => {
    await create({ definition: MONITOR, requirable: false });

    expect(text()).toContain('Edit Property');
    expect(input('name')?.value).toBe('Monitor');
    expect(input('required')).toBeNull();

    await submit();

    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Monitor', type: 'CHECKBOX' })
    );
  });
});
