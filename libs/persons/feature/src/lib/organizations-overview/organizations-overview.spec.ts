import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Dialog } from '@eam-js/components/dialog';
import { QueryClient } from '@eam-js/core/http';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { of } from 'rxjs';
import en from '../../i18n/en.json';
import { OrganizationDialog } from '../dialogs/organization-dialog';
import { MOCK_ORGANIZATIONS } from './mock-organizations';
import { OrganizationsOverview } from './organizations-overview';

describe('OrganizationsOverview', () => {
  let fixture: ComponentFixture<OrganizationsOverview>;
  let element: HTMLElement;
  let portal: HTMLElement;
  let openDialog: ReturnType<typeof vi.fn>;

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
    element = fixture.nativeElement;
    fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    openDialog = vi.fn(() => ({ closed: of(null) }));
    portal = document.createElement('div');
    portal.id = 'persons-shell-actions__portal';
    document.body.appendChild(portal);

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
        provideRouter([]),
        { provide: Dialog, useValue: { open: openDialog } },
      ],
    }).compileComponents();
  });

  afterEach(() => portal.remove());

  it('shows the active organizations with city, role and employees', async () => {
    await render();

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
    ).toBe(`/organizations/${MOCK_ORGANIZATIONS[0].id}`);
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
});
