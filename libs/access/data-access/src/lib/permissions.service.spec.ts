import { HttpTestingController } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '@vuestra/core/auth';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { PermissionsService } from './permissions.service';

const URL =
  'https://api.cycrilabs.com/api/business/query/profile/me/permissions';

describe('PermissionsService', () => {
  const isAuthenticated = signal(true);
  let http: HttpTestingController;
  let service: PermissionsService;

  const request = async () => {
    TestBed.tick();
    return vi.waitFor(() => http.expectOne(URL));
  };

  beforeEach(() => {
    isAuthenticated.set(true);
    TestBed.configureTestingModule({
      providers: [
        provideHttpTesting(),
        {
          provide: AuthService,
          useValue: { isAuthenticated, user: signal({ id: 'alice' }) },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(PermissionsService);
  });

  afterEach(() => http.verify());

  it('holds no permission until they are loaded', async () => {
    const permissions = await request();
    expect(service.has('projects.create')).toBe(false);

    permissions.flush({ permissions: ['projects.create', 'unknown'] });

    await vi.waitFor(() => expect(service.has('projects.create')).toBe(true));
    expect(service.has('issues.create')).toBe(false);
  });

  it('waits for the permissions when checking one', async () => {
    const allowed = service.check('projects.create');
    const denied = service.check('access.roles.manage');

    (await request()).flush({ permissions: ['projects.create'] });

    expect(await allowed).toBe(true);
    expect(await denied).toBe(false);
  });

  it('holds no permission and loads nothing without a login', async () => {
    isAuthenticated.set(false);
    TestBed.tick();

    expect(await service.check('projects.create')).toBe(false);
    expect(service.has('projects.create')).toBe(false);
    http.expectNone(URL);
  });

  it('drops the permissions with the login', async () => {
    (await request()).flush({ permissions: ['projects.create'] });
    await vi.waitFor(() => expect(service.has('projects.create')).toBe(true));

    isAuthenticated.set(false);

    expect(service.has('projects.create')).toBe(false);
  });
});
