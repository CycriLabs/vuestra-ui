import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DESK_PROPERTY_TYPES, OrganizationDto } from '@vuestra/persons/api';
import { DeskPropertiesRepository } from '@vuestra/persons/data-access';
import { PropertyDefinition } from '@vuestra/properties/api';
import { PropertyDefinitionDialog } from '@vuestra/properties/shared';
import { PROPERTIES_TEST_TRANSLATIONS } from '@vuestra/properties/ui';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { DeskPropertiesCard } from './desk-properties-card';

const [OWNED, , ARCHIVED] = TEST_ORGANIZATIONS;
type Mock = ReturnType<typeof vi.fn>;

const MONITOR: PropertyDefinition = {
  key: 'monitor',
  name: 'Monitor',
  type: 'CHECKBOX',
  required: false,
  position: 0,
};
const SIZE: PropertyDefinition = {
  key: 'size',
  name: 'Size',
  type: 'NUMBER',
  required: false,
  position: 1,
  unit: 'inch',
};

@Component({
  imports: [DeskPropertiesCard],
  template: `<organization-desk-properties [organization]="organization()" />`,
})
class Host {
  readonly organization = signal<OrganizationDto>(OWNED);
}

describe('DeskPropertiesCard', () => {
  let fixture: ComponentFixture<Host>;
  let element: HTMLElement;
  let openDialog: Mock;
  let confirm: Mock;
  let toast: { success: Mock; error: Mock };
  let repository: DeskPropertiesRepository;

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(
      candidate =>
        candidate.textContent?.trim().endsWith(label) ||
        candidate.getAttribute('aria-label') === label
    );
  const list = () =>
    fixture.debugElement.query(
      debug => debug.name === 'property-definitions-list'
    );

  async function render(organization: OrganizationDto = OWNED) {
    fixture = TestBed.createComponent(Host);
    fixture.componentInstance.organization.set(organization);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    openDialog = vi.fn(() => ({ closed: of(null) }));
    confirm = vi.fn(() => of(true));
    toast = { success: vi.fn(), error: vi.fn() };
    await TestBed.configureTestingModule({
      imports: [
        Host,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en, ...PROPERTIES_TEST_TRANSLATIONS } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();
    repository = TestBed.inject(DeskPropertiesRepository);
    vi.spyOn(repository, 'list').mockReturnValue(of([MONITOR, SIZE]));
    vi.spyOn(repository, 'create').mockReturnValue(of(SIZE));
    vi.spyOn(repository, 'update').mockReturnValue(of(MONITOR));
    vi.spyOn(repository, 'delete').mockReturnValue(of(undefined));
    vi.spyOn(repository, 'reorder').mockReturnValue(of([SIZE, MONITOR]));
  });

  it('lists the desk properties', async () => {
    await render();

    expect(repository.list).toHaveBeenCalledWith({
      id: OWNED.id,
      type: 'DESK',
    });
    expect(text()).toContain('Monitor');
    expect(text()).toContain('Size');
    expect(text()).toContain('inch');
  });

  it('switches to the properties of parking spaces', async () => {
    await render();

    Array.from(element.querySelectorAll<HTMLElement>('[role="radio"]'))
      .find(option => option.textContent?.includes('Parking spaces'))
      ?.click();
    await fixture.whenStable();

    expect(repository.list).toHaveBeenCalledWith({
      id: OWNED.id,
      type: 'PARKING_SPACE',
    });
  });

  it('adds a property of a desk type, without required values', async () => {
    const definition = { name: 'Size', type: 'NUMBER', required: false };
    openDialog.mockReturnValue({ closed: of(definition) });
    await render();

    button('Add Property')?.click();

    expect(openDialog).toHaveBeenCalledWith(
      PropertyDefinitionDialog,
      expect.objectContaining({
        data: { types: DESK_PROPERTY_TYPES, requirable: false },
      })
    );
    await vi.waitFor(() =>
      expect(repository.create).toHaveBeenCalledWith(
        { id: OWNED.id, type: 'DESK' },
        definition
      )
    );
    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith({
        message: 'persons.deskProperties.notifications.created',
        params: { name: 'Size' },
      })
    );
  });

  it('edits a property by its key', async () => {
    const definition = { name: 'Screen', type: 'CHECKBOX', required: false };
    openDialog.mockReturnValue({ closed: of(definition) });
    await render();

    button('Edit "Monitor"')?.click();

    expect(openDialog).toHaveBeenCalledWith(
      PropertyDefinitionDialog,
      expect.objectContaining({
        data: expect.objectContaining({ definition: MONITOR }),
      })
    );
    await vi.waitFor(() =>
      expect(repository.update).toHaveBeenCalledWith(
        { id: OWNED.id, type: 'DESK' },
        'monitor',
        definition
      )
    );
  });

  it('deletes a property once confirmed', async () => {
    await render();

    button('Remove "Monitor"')?.click();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ params: { name: 'Monitor' } })
    );
    await vi.waitFor(() =>
      expect(repository.delete).toHaveBeenCalledWith(
        { id: OWNED.id, type: 'DESK' },
        'monitor'
      )
    );
  });

  it('reorders the properties and resets a rejected order', async () => {
    vi.mocked(repository.reorder).mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            { code: 'PROPERTY_ORDER_INVALID', message: 'keys' },
          ])
      )
    );
    await render();

    list().triggerEventHandler('reorder', ['size', 'monitor']);

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'persons.deskProperties.errors.reorder',
        message:
          'The properties were changed in the meantime. Reload and try again.',
      })
    );
    expect(repository.reorder).toHaveBeenCalledWith(
      { id: OWNED.id, type: 'DESK' },
      ['size', 'monitor']
    );
  });

  it('translates rejected definitions', async () => {
    openDialog.mockReturnValue({ closed: of({ name: 'Monitor' }) });
    vi.mocked(repository.create).mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            {
              code: 'PROPERTY_NAME_DUPLICATE',
              message: 'duplicate',
              value: 'monitor',
            },
          ])
      )
    );
    await render();

    button('Add Property')?.click();

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'persons.deskProperties.errors.create',
        message: 'A property with this name exists already.',
      })
    );
  });

  it('shows the properties of archived organizations read-only', async () => {
    await render(ARCHIVED);

    expect(text()).toContain('Monitor');
    expect(button('Add Property')).toBeUndefined();
    expect(button('Edit "Monitor"')).toBeUndefined();
  });
});
