import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { provideL10n } from '@eam-js/core/l10n';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { AddEmployeeDialog } from '../dialogs/employee-dialog';
import { MOCK_ORGANIZATIONS } from '../mock-data';
import { OrganizationDetails } from './organization-details';
import { PATH_PARAM_ORGANIZATION_ID } from './organization-details-store';

const [OWNED, EMPLOYED] = MOCK_ORGANIZATIONS;

describe('OrganizationDetails', () => {
  let fixture: ComponentFixture<OrganizationDetails>;
  let element: HTMLElement;
  let portal: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;
  let confirm: ReturnType<typeof vi.fn>;

  const text = () =>
    `${portal.textContent} ${element.textContent}`.replace(/\s+/g, ' ');
  const button = (label: string) =>
    Array.from(document.querySelectorAll('button')).find(candidate =>
      candidate.textContent?.trim().endsWith(label)
    );

  async function settle() {
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  async function render(organizationId: string) {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: {
        paramMap: of(
          convertToParamMap({ [PATH_PARAM_ORGANIZATION_ID]: organizationId })
        ),
      },
    });
    fixture = TestBed.createComponent(OrganizationDetails);
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
    await settle();
  }

  beforeEach(async () => {
    openDialog = vi.fn(() => ({ closed: of(null) }));
    confirm = vi.fn(() => of(false));
    portal = document.createElement('div');
    portal.id = 'persons-shell-actions__portal';
    document.body.appendChild(portal);

    await TestBed.configureTestingModule({
      imports: [
        OrganizationDetails,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              persons: en,
              'organizationRole.owner': 'Owner',
              'organizationRole.admin': 'Admin',
              'organizationRole.employee': 'Employee',
              'loginStatus.connected': 'Connected',
              'loginStatus.notConnected': 'Not yet logged in',
              'loginStatus.noEmail': 'No email',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: ActivatedRoute, useValue: {} },
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('shows the organization and its current employees', async () => {
    await render(OWNED.id);

    expect(text()).toContain('CycriLabs GmbH');
    expect(text()).toContain('Kaiserstraße 1, 76131 Karlsruhe');
    expect(text()).toContain('office@cycrilabs.com');
    expect(text()).toContain('Olivia Owner');
    expect(text()).toContain('since Jan 1, 2020');
    expect(text()).toContain('Mar 1, 2026 – Dec 31, 2026');
    expect(text()).toContain('Not yet logged in');
    expect(text()).toContain('No email');
    expect(text()).not.toContain('Dave Former');
  });

  it('offers the owner to edit, archive and manage employees', async () => {
    await render(OWNED.id);

    expect(button('Edit')).toBeDefined();
    expect(button('Archive')).toBeDefined();

    button('Add Employee')!.click();
    expect(openDialog).toHaveBeenCalledWith(
      AddEmployeeDialog,
      expect.objectContaining({ data: { myRole: 'OWNER' } })
    );

    button('Archive')!.click();
    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({
        params: { organization: 'CycriLabs GmbH' },
      })
    );
  });

  it('shows employees no actions', async () => {
    await render(EMPLOYED.id);

    expect(text()).toContain('Vuestra Consulting AG');
    expect(button('Edit')).toBeUndefined();
    expect(button('Archive')).toBeUndefined();
    expect(button('Add Employee')).toBeUndefined();
    expect(text()).not.toContain('Actions');
  });

  it('shows former employees on request and searches', async () => {
    await render(OWNED.id);

    element
      .querySelector<HTMLButtonElement>('#organization-employees-former')!
      .click();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).toContain('Dave Former');
    });

    const search = element.querySelector<HTMLInputElement>(
      '#organization-employees-search'
    )!;
    search.value = 'carter';
    search.dispatchEvent(new Event('input'));
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(text()).not.toContain('Olivia Owner');
    });
    expect(text()).toContain('Carol Carter');
  });

  it('reports unknown organizations as not found', async () => {
    await render('unknown');

    expect(text()).toContain('Organization not found');
  });
});
