import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { OrganizationsApiService } from './organizations-api.service';

const API = 'https://api.cycrilabs.com/api/business';

describe('OrganizationsApiService', () => {
  let httpController: HttpTestingController;
  let service: OrganizationsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(OrganizationsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should list all organizations', async () => {
    const response = { data: [], meta: {} };

    const result = firstValueFrom(service.list());

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/organizations` })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should list organizations by status', async () => {
    const result = firstValueFrom(service.list('ARCHIVED'));

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/organizations?status=ARCHIVED`,
      })
      .flush({ data: [] });

    expect(await result).toEqual({ data: [] });
  });

  it('should read an organization', async () => {
    const response = { id: 'org-1' };

    const result = firstValueFrom(service.read('org-1'));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/organizations/org-1` })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should create an organization', async () => {
    const organization = { id: 'org-1', name: 'CycriLabs GmbH' };

    const result = firstValueFrom(
      service.create({ data: { name: 'CycriLabs GmbH' }, metadata: {} })
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/organizations`,
    });
    expect(request.request.body).toEqual({
      data: { name: 'CycriLabs GmbH' },
      metadata: {},
    });
    request.flush({ data: organization });

    expect(await result).toEqual(organization);
  });

  it('should update an organization', async () => {
    const organization = { id: 'org-1', name: 'CycriLabs AG' };

    const result = firstValueFrom(
      service.update('org-1', {
        data: { name: 'CycriLabs AG', email: null, address: null },
        metadata: {},
      })
    );

    httpController
      .expectOne({ method: 'PUT', url: `${API}/command/organizations/org-1` })
      .flush({ data: organization });

    expect(await result).toEqual(organization);
  });

  it('should archive an organization', async () => {
    const organization = { id: 'org-1', status: 'ARCHIVED' };

    const result = firstValueFrom(service.archive('org-1'));

    httpController
      .expectOne({
        method: 'POST',
        url: `${API}/command/organizations/org-1/archive`,
      })
      .flush({ data: organization });

    expect(await result).toEqual(organization);
  });

  it('should restore an organization', async () => {
    const organization = { id: 'org-1', status: 'ACTIVE' };

    const result = firstValueFrom(service.restore('org-1'));

    httpController
      .expectOne({
        method: 'POST',
        url: `${API}/command/organizations/org-1/restore`,
      })
      .flush({ data: organization });

    expect(await result).toEqual(organization);
  });
});
