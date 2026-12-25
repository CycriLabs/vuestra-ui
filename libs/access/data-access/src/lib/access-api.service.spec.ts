import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { Observable } from 'rxjs';
import { AccessApiService } from './access-api.service';

const ROLE = { name: 'Leads', description: '', permissions: [] };

describe('AccessApiService', () => {
  it.each<
    [string, string, unknown, (api: AccessApiService) => Observable<unknown>]
  >([
    ['GET', 'query/access/permissions', null, api => api.permissions()],
    ['GET', 'query/access/roles', null, api => api.roles()],
    ['GET', 'query/access/roles/r1', null, api => api.role('r1')],
    [
      'GET',
      'query/access/roles/r1/members',
      null,
      api => api.roleMembers('r1'),
    ],
    ['POST', 'command/access/roles', ROLE, api => api.createRole(ROLE)],
    ['PUT', 'command/access/roles/r1', ROLE, api => api.updateRole('r1', ROLE)],
    ['DELETE', 'command/access/roles/r1', null, api => api.deleteRole('r1')],
    [
      'POST',
      'command/access/roles/r1/members',
      { personId: 'p1' },
      api => api.assignRole('r1', 'p1'),
    ],
    [
      'DELETE',
      'command/access/roles/r1/members/p1',
      null,
      api => api.unassignRole('r1', 'p1'),
    ],
  ])('should send %s %s', (method, path, body, send) => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });

    send(TestBed.inject(AccessApiService)).subscribe();

    const { request } = TestBed.inject(HttpTestingController).expectOne(call =>
      call.url.endsWith(`/business/${path}`)
    );
    expect(request.method).toBe(method);
    expect(request.body ?? null).toEqual(body);
  });
});
