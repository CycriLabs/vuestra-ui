import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { TeamsApiService } from './teams-api.service';

const API = 'https://api.cycrilabs.com/api/business';
const TEAMS = 'organizations/org-1/teams';
const TEAM = {
  id: 'team-1',
  organizationId: 'org-1',
  name: 'Sales',
  memberCount: 0,
};

describe('TeamsApiService', () => {
  let httpController: HttpTestingController;
  let service: TeamsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(TeamsApiService);
  });

  afterEach(() => httpController.verify());

  it('should list the teams', async () => {
    const result = firstValueFrom(service.list('org-1'));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/${TEAMS}` })
      .flush({ data: [TEAM] });

    expect(await result).toEqual({ data: [TEAM] });
  });

  it('should read a team with its members', async () => {
    const result = firstValueFrom(service.read('org-1', 'team-1'));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/${TEAMS}/team-1` })
      .flush({ ...TEAM, members: [] });

    expect(await result).toEqual({ ...TEAM, members: [] });
  });

  it('should create and update a team', async () => {
    const payload = { data: { name: 'Sales' }, metadata: {} };
    const created = firstValueFrom(service.create('org-1', payload));
    const createRequest = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/${TEAMS}`,
    });
    expect(createRequest.request.body).toEqual(payload);
    createRequest.flush({ data: TEAM });
    expect(await created).toEqual(TEAM);

    const updated = firstValueFrom(service.update('org-1', 'team-1', payload));
    httpController
      .expectOne({ method: 'PUT', url: `${API}/command/${TEAMS}/team-1` })
      .flush({ data: TEAM });
    expect(await updated).toEqual(TEAM);
  });

  it('should delete a team', async () => {
    const result = firstValueFrom(service.delete('org-1', 'team-1'), {
      defaultValue: undefined,
    });

    httpController
      .expectOne({ method: 'DELETE', url: `${API}/command/${TEAMS}/team-1` })
      .flush(null);

    await result;
  });

  it('should add and remove members', async () => {
    const payload = { data: { employmentIds: ['emp-1'] }, metadata: {} };
    const added = firstValueFrom(
      service.addMembers('org-1', 'team-1', payload)
    );
    const addRequest = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/${TEAMS}/team-1/members`,
    });
    expect(addRequest.request.body).toEqual(payload);
    addRequest.flush({ data: { ...TEAM, memberCount: 1 } });
    expect((await added).memberCount).toBe(1);

    const removed = firstValueFrom(
      service.removeMember('org-1', 'team-1', 'emp-1'),
      { defaultValue: undefined }
    );
    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/${TEAMS}/team-1/members/emp-1`,
      })
      .flush(null);
    await removed;
  });
});
