import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PermissionsService } from '@vuestra/access/data-access';
import { permissionGuard } from './permission-guard';

@Component({ template: '' })
class Page {}

describe('permissionGuard', () => {
  const check = vi.fn();

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PermissionsService, useValue: { check } },
        provideRouter([
          { path: '', pathMatch: 'full', component: Page },
          { path: 'other', component: Page },
          {
            path: 'roles',
            component: Page,
            canActivate: [permissionGuard('access.roles.manage')],
          },
        ]),
      ],
    });
  });

  it('opens the route with the permission', async () => {
    check.mockResolvedValue(true);

    await RouterTestingHarness.create('/roles');

    expect(check).toHaveBeenCalledWith('access.roles.manage');
    expect(TestBed.inject(Router).url).toBe('/roles');
  });

  it('leads to the start page when opened directly', async () => {
    check.mockResolvedValue(false);

    await RouterTestingHarness.create('/roles');

    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('stays on the current page within the app', async () => {
    check.mockResolvedValue(false);
    await RouterTestingHarness.create('/other');

    const router = TestBed.inject(Router);
    expect(await router.navigateByUrl('/roles')).toBe(false);

    expect(router.url).toBe('/other');
  });
});
