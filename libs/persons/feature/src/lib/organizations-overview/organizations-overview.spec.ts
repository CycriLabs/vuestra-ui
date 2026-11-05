import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { Dialog } from '@vuestra/components/dialog';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { PersonStatus } from '@vuestra/persons/api';
import { OrganizationsApiService } from '@vuestra/persons/data-access';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { OrganizationDialog } from '../dialogs/organization-dialog';
import { TEST_ORGANIZATIONS } from '../testing/test-data';
import { OrganizationsOverview } from './organizations-overview';

describe('OrganizationsOverview', () => {
  let fixture: ComponentFixture<OrganizationsOverview>;
  let element: HTMLElement;
  let portal: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;
  let service: {
    list: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
  };
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  const text = () =>
    `${portal.textContent} ${element.textContent}`.replace(/\s+/g, ' ');
  const cards = () => Array.from(element.querySelectorAll('organization-card'));

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  async function render() {
    fixture = TestBed.createComponent(OrganizationsOverview);
    portal = renderFeatureShellSlot('actions');
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    openDialog = vi.fn(() => ({ closed: of(null) }));
    service = {
      list: vi.fn((status?: PersonStatus) =>
        of({
          data: TEST_ORGANIZATIONS.filter(
            organization => !status || organization.status === status
          ),
        })
      ),
      create: vi.fn(() => of(TEST_ORGANIZATIONS[0])),
    };
    toast = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [
        OrganizationsOverview,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              'organizationRole.owner': 'Owner',
              'organizationRole.admin': 'Admin',
              'organizationRole.employee': 'Employee',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideFeatureShellSlotsTesting(),
        provideRouter([]),
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: OrganizationsApiService, useValue: service },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('shows the active organizations with city, role and employees', async () => {
    await render();

    expect(service.list).toHaveBeenCalledWith('ACTIVE');
    expect(cards()).toHaveLength(2);
    expect(text()).toContain('CycriLabs GmbH');
    expect(text()).toContain('Karlsruhe');
    expect(text()).toContain('Owner');
    expect(text()).toContain('12 employees');
    expect(text()).not.toContain('1 employee ');
    expect(text()).toContain('No address');
    expect(text()).not.toContain('Old Ventures KG');
    expect(
      element.querySelector('organization-card a')?.getAttribute('href')
    ).toBe(`/organizations/${TEST_ORGANIZATIONS[0].id}`);
  });

  it('shows archived organizations on request', async () => {
    await render();

    element
      .querySelector<HTMLButtonElement>('#organizations-show-archived')!
      .click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(cards()).toHaveLength(3);
    });
    expect(service.list).toHaveBeenLastCalledWith(undefined);
    expect(text()).toContain('Old Ventures KG');
    expect(text()).toContain('Archived');
  });

  it('opens the dialog to create an organization', async () => {
    await render();

    Array.from(portal.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Create Organization'))!
      .click();

    expect(openDialog).toHaveBeenCalledWith(
      OrganizationDialog,
      expect.anything()
    );
  });

  it('creates an organization and opens it', async () => {
    const organization = { name: 'CycriLabs GmbH', email: null, address: null };
    openDialog.mockReturnValue({ closed: of(organization) });
    await render();
    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigate')
      .mockResolvedValue(true);

    Array.from(portal.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Create Organization'))!
      .click();

    await vi.waitFor(() =>
      expect(navigate).toHaveBeenCalledWith([
        '/organizations',
        TEST_ORGANIZATIONS[0].id,
      ])
    );
    expect(service.create).toHaveBeenCalledWith({
      data: organization,
      metadata: {},
    });
    expect(toast.success).toHaveBeenCalled();
  });

  it('reports organizations that could not be created', async () => {
    openDialog.mockReturnValue({ closed: of({ name: 'Copy' }) });
    service.create.mockReturnValue(
      throwError(() => new ApiError('Person with email exists.', 400))
    );
    await render();

    Array.from(portal.querySelectorAll('button'))
      .find(button => button.textContent?.includes('Create Organization'))!
      .click();

    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'persons.organizationsOverview.errors.create',
        message: 'Person with email exists.',
      })
    );
  });

  it('shows the error of a failed request', async () => {
    service.list.mockReturnValue(
      throwError(() => new ApiError('Service unavailable', 503))
    );
    await render();

    expect(cards()).toHaveLength(0);
    expect(element.querySelector('vx-api-error-box')).not.toBeNull();
  });
});
