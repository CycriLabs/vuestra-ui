import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PrincipalDto, RoleDto, RoleMemberDto } from '@vuestra/access/api';
import {
  AccessApiService,
  PermissionsService,
} from '@vuestra/access/data-access';
import { PrincipalLabel, PrincipalPicker } from '@vuestra/access/shared';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { ToastService } from '@vuestra/components/toast';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { UsersRepository } from '@vuestra/users/data-access';
import { of, throwError } from 'rxjs';
import en from '../../i18n/roles/en.json';
import { RoleActions } from './role-actions';
import { RoleDetails } from './role-details';
import { RoleMembers } from './role-members';

const ROLE: RoleDto = {
  id: 'r1',
  code: 'leads',
  name: 'Leads',
  system: false,
  defaultForAll: false,
  allPermissions: false,
  permissions: ['projects.create', 'removed.permission'],
  assignmentCount: 1,
};
const ALICE: RoleMemberDto = { personId: 'p1', firstName: 'Alice' };

@Component({ selector: 'principal-picker', template: '' })
class PickerStub {
  readonly id = input<string>();
  readonly type = input<string>();
  readonly placeholder = input<string>();
  readonly extra = input<PrincipalDto | null>();
  readonly exclude = input<readonly PrincipalDto[]>();
  readonly picked = output<PrincipalDto>();
}

@Component({ selector: 'principal-label', template: '{{ principal().name }}' })
class LabelStub {
  readonly principal = input.required<PrincipalDto>();
}

@Component({ template: 'start page' })
class Empty {}

describe('RoleDetails', () => {
  let harness: RouterTestingHarness;
  const confirm = vi.fn();
  const check = vi.fn();
  const toast = { success: vi.fn(), error: vi.fn() };
  const client = {
    role: vi.fn(),
    roleMembers: vi.fn(),
    permissions: vi.fn(),
    updateRole: vi.fn(),
    deleteRole: vi.fn(),
    assignRole: vi.fn(),
    unassignRole: vi.fn(),
  };

  const page = () => harness.routeNativeElement as HTMLElement;
  const settle = () => settleFixture(harness.fixture);
  const actions = () =>
    harness.routeDebugElement?.injector.get(RoleActions) as RoleActions;
  const removeButton = () =>
    page().querySelector<HTMLButtonElement>('[aria-label="Remove Alice"]');

  async function open(role: Partial<RoleDto> = {}, members = [ALICE]) {
    client.role.mockReturnValue(of({ ...ROLE, ...role }));
    client.roleMembers.mockReturnValue(of({ data: members }));
    await harness.navigateByUrl('/users/roles/r1');
    await settle();
  }

  async function save() {
    page().querySelector<HTMLButtonElement>('button[type=submit]')?.click();
    await settle();
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    confirm.mockReturnValue(of(true));
    check.mockResolvedValue(true);
    client.permissions.mockReturnValue(
      of({
        data: [
          { key: 'issues.create', module: 'projects', description: '' },
          { key: 'projects.create', module: 'projects', description: '' },
        ],
      })
    );
    client.updateRole.mockReturnValue(of(ROLE));
    client.deleteRole.mockReturnValue(of(undefined));
    client.assignRole.mockReturnValue(of(ALICE));
    client.unassignRole.mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { roles: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideRouter([
          { path: 'users/roles/:roleId', component: RoleDetails },
          { path: '**', component: Empty },
        ]),
        { provide: AccessApiService, useValue: client },
        { provide: PermissionsService, useValue: { check } },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: ToastService, useValue: toast },
        {
          provide: UsersRepository,
          useValue: {
            user: () => ({
              queryKey: ['me'],
              queryFn: () => ({ id: 'p1', firstName: 'Alice' }),
            }),
          },
        },
      ],
    });
    TestBed.overrideComponent(RoleMembers, {
      remove: { imports: [PrincipalPicker, PrincipalLabel] },
      add: { imports: [PickerStub, LabelStub] },
    });
    harness = await RouterTestingHarness.create();
  });

  it('should save the permissions of the catalog only', async () => {
    await open();
    page()
      .querySelector<HTMLInputElement>('[id="role-issues.create"]')
      ?.click();
    await save();

    expect(client.updateRole).toHaveBeenCalledWith('r1', {
      name: 'Leads',
      description: '',
      permissions: ['issues.create', 'projects.create'],
    });
    expect(toast.success).toHaveBeenCalled();
  });

  it('should keep unsaved changes when a person is assigned', async () => {
    await open();
    page()
      .querySelector<HTMLInputElement>('[id="role-issues.create"]')
      ?.click();
    harness.routeDebugElement
      ?.query(By.directive(PickerStub))
      .componentInstance.picked.emit({ type: 'PERSON', id: 'p2' });
    await settle();

    expect(client.assignRole).toHaveBeenCalledWith('r1', 'p2');
    expect(client.role).toHaveBeenCalledTimes(2);
    expect(
      page().querySelector<HTMLInputElement>('[id="role-issues.create"]')
        ?.checked
    ).toBe(true);
  });

  it('should not save a blank name', async () => {
    await open();
    const name = page().querySelector<HTMLInputElement>('#role-name');
    if (name) {
      name.value = '  ';
      name.dispatchEvent(new Event('input'));
    }
    await save();

    expect(client.updateRole).not.toHaveBeenCalled();
  });

  it('should show why saving failed', async () => {
    client.updateRole.mockReturnValue(
      throwError(() => new ApiError('Name already taken', 409))
    );
    await open();
    await save();

    expect(page().textContent).toContain('Name already taken');
  });

  it('should keep the name of a system role that applies to everyone', async () => {
    await open({ system: true, defaultForAll: true });

    expect(page().querySelector<HTMLInputElement>('#role-name')?.disabled).toBe(
      true
    );
    expect(page().textContent).toContain('applies to everyone');
    expect(client.roleMembers).not.toHaveBeenCalled();
  });

  it('should not offer to remove the last administrator', async () => {
    await open({ code: 'administrator', system: true, allPermissions: true });

    expect(removeButton()?.disabled).toBe(true);
    expect(page().textContent).toContain('grants every permission');
  });

  it('should leave the page when the user may not manage roles any more', async () => {
    await open();
    check.mockResolvedValue(false);
    removeButton()?.click();
    await settle();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'roles.unassignMeMessage' })
    );
    expect(client.unassignRole).toHaveBeenCalledWith('r1', 'p1');
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/'));
  });

  it('should delete the role after asking', async () => {
    await open();
    confirm.mockReturnValueOnce(of(false));
    actions().delete(ROLE);
    expect(client.deleteRole).not.toHaveBeenCalled();

    actions().delete(ROLE);
    await vi.waitFor(() =>
      expect(TestBed.inject(Router).url).toBe('/users/roles')
    );
    expect(client.deleteRole).toHaveBeenCalledWith('r1');
    expect(client.role).toHaveBeenCalledTimes(1);
  });

  it('should tell that a role does not exist', async () => {
    client.role.mockReturnValue(throwError(() => new ApiError('Nope', 404)));
    await harness.navigateByUrl('/users/roles/r1');
    await settle();

    expect(page().textContent).toContain('Role not found');
  });
});
