import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { TeamsApiService } from '@vuestra/persons/data-access';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { TeamDialog, TeamMembersDialog } from '../dialogs/team-dialog';
import { TEST_ORGANIZATIONS, TEST_TEAMS } from '../testing/test-data';
import { OrganizationDetailsStore } from './organization-details-store';
import { OrganizationTeamsCard } from './organization-teams-card';
import { OrganizationTeamsStore } from './organization-teams-store';

const [OWNED] = TEST_ORGANIZATIONS;
type Mock = ReturnType<typeof vi.fn>;

describe('OrganizationTeamsCard', () => {
  let fixture: ComponentFixture<OrganizationTeamsCard>;
  let element: HTMLElement;
  let openDialog: Mock;
  let confirm: Mock;
  let teams: { list: Mock; create: Mock; update: Mock; delete: Mock };
  let toast: { success: Mock; error: Mock };
  const canManage = signal(true);

  const text = () => element.textContent?.replace(/\s+/g, ' ') ?? '';
  const button = (label: string) =>
    Array.from(element.querySelectorAll('button')).find(
      candidate =>
        candidate.textContent?.trim().endsWith(label) ||
        candidate.getAttribute('aria-label') === label
    );

  async function render() {
    fixture = TestBed.createComponent(OrganizationTeamsCard);
    element = fixture.nativeElement;
    fixture.detectChanges();
    const queryClient = TestBed.inject(QueryClient);
    await vi.waitFor(() => expect(queryClient.isFetching()).toBe(0));
    await fixture.whenStable();
  }

  beforeEach(async () => {
    canManage.set(true);
    openDialog = vi.fn(() => ({ closed: of(null) }));
    confirm = vi.fn(() => of(true));
    teams = {
      list: vi.fn(() =>
        of({ data: TEST_TEAMS, meta: { count: 2, filterCount: 2 } })
      ),
      create: vi.fn(() => of(TEST_TEAMS[1])),
      update: vi.fn(() => of(TEST_TEAMS[0])),
      delete: vi.fn(() => of(undefined)),
    };
    toast = { success: vi.fn(), error: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [
        OrganizationTeamsCard,
        TranslocoTestingModule.forRoot({
          langs: { en: { persons: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideHttpTesting(),
        OrganizationTeamsStore,
        {
          provide: OrganizationDetailsStore,
          useValue: { organization: signal(OWNED), canManage },
        },
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: TeamsApiService, useValue: teams },
        { provide: ToastService, useValue: toast },
      ],
    }).compileComponents();
  });

  it('lists the teams with their member count and description', async () => {
    await render();

    expect(element.querySelectorAll('[data-team]')).toHaveLength(2);
    expect(text()).toContain('Marketing');
    expect(text()).toContain('1 members · Campaigns and events');
    expect(text()).toContain('Sales');
  });

  it('creates a team from the dialog', async () => {
    openDialog.mockReturnValue({ closed: of({ name: 'Sales' }) });
    await render();

    button('Create Team')?.click();

    expect(openDialog).toHaveBeenCalledWith(
      TeamDialog,
      expect.objectContaining({ data: {} })
    );
    await vi.waitFor(() =>
      expect(teams.create).toHaveBeenCalledWith(OWNED.id, {
        data: { name: 'Sales' },
        metadata: {},
      })
    );
    await vi.waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith({
        message: 'persons.teams.notifications.created',
        params: { team: 'Sales' },
      })
    );
  });

  it('renames a team', async () => {
    const changes = { name: 'Brand', description: null };
    openDialog.mockReturnValue({ closed: of(changes) });
    await render();

    button('Edit Marketing')?.click();

    await vi.waitFor(() =>
      expect(teams.update).toHaveBeenCalledWith(OWNED.id, 'team-marketing', {
        data: changes,
        metadata: {},
      })
    );
  });

  it('opens the members of a team', async () => {
    await render();

    button('Members of Marketing')?.click();

    expect(openDialog).toHaveBeenCalledWith(
      TeamMembersDialog,
      expect.objectContaining({
        data: {
          organizationId: OWNED.id,
          team: TEST_TEAMS[0],
          canManage: true,
        },
      })
    );
  });

  it('explains where a team is still used when deleting it', async () => {
    teams.delete.mockReturnValue(
      throwError(
        () =>
          new ApiError('Validation failed', 400, [
            {
              code: 'TEAM_IN_USE',
              message: 'in use',
              source: 'floorPlans[plan-1]',
              value: 'HQ',
            },
            {
              code: 'TEAM_IN_USE',
              message: 'in use',
              source: 'desks[desk-1]',
              value: 'Annex / 12',
            },
          ])
      )
    );
    await render();

    button('Delete Marketing')?.click();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ params: { team: 'Marketing' } })
    );
    await vi.waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith({
        title: 'persons.teams.errors.delete',
        message:
          'Floor plans or desks are reserved for the team: HQ, Annex / 12. Remove the team from them first.',
      })
    );
  });

  it('shows employees the members only', async () => {
    canManage.set(false);
    await render();

    expect(button('Create Team')).toBeUndefined();
    expect(button('Edit Marketing')).toBeUndefined();
    expect(button('Delete Marketing')).toBeUndefined();
    expect(button('Members of Marketing')).toBeDefined();
  });
});
