import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RolePermission } from '@vuestra/access/api';
import { PermissionsService } from '@vuestra/access/data-access';
import { Dialog } from '@vuestra/components/dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { PersonsClient } from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { CreatePersonDialog } from '../dialogs/create-person-dialog';
import { PersonsOverview } from './persons-overview';

describe('PersonsOverview', () => {
  const held = signal<RolePermission[]>([]);
  let fixture: ComponentFixture<PersonsOverview>;
  let portal: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;

  const addButton = () =>
    Array.from(portal.querySelectorAll('button')).find(button =>
      button.textContent?.includes('Add Person')
    );
  const press = (key: string, target: EventTarget = document.body) =>
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

  async function render(...permissions: RolePermission[]) {
    held.set(permissions);
    fixture = TestBed.createComponent(PersonsOverview);
    portal = renderFeatureShellSlot('actions');
    fixture.detectChanges();
    await settleFixture(fixture);
  }

  beforeEach(async () => {
    openDialog = vi.fn();
    await TestBed.configureTestingModule({
      imports: [
        PersonsOverview,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideRouter([]),
        {
          provide: PermissionsService,
          useValue: { has: (key: RolePermission) => held().includes(key) },
        },
        { provide: Dialog, useValue: { open: openDialog, openDialogs: [] } },
        {
          provide: PersonsClient,
          useValue: {
            read: () =>
              of({
                data: [{ id: 'person-1', firstName: 'Mia', lastName: 'Berg' }],
                meta: { totalCount: 1 },
              }),
          },
        },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('opens the dialog with the button', async () => {
    await render('persons.create');

    addButton()?.click();

    expect(openDialog).toHaveBeenCalledExactlyOnceWith(
      CreatePersonDialog,
      expect.anything()
    );
  });

  it('opens the dialog with the key c, except while typing', async () => {
    await render('persons.create');
    const input = document.createElement('textarea');
    portal.append(input);

    press('c', input);
    expect(openDialog).not.toHaveBeenCalled();

    press('c');
    expect(openDialog).toHaveBeenCalledOnce();
  });

  it('offers only the list without the permission', async () => {
    await render('projects.create');

    expect(fixture.nativeElement.textContent).toContain('Mia Berg');
    expect(addButton()).toBeUndefined();

    press('c');
    expect(openDialog).not.toHaveBeenCalled();
  });
});
