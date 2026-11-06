import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { FloorPlansApiService } from './floor-plans-api.service';

const API = 'https://api.cycrilabs.com/api/business';
const PLANS = 'organizations/org-1/floor-plans';

describe('FloorPlansApiService', () => {
  let httpController: HttpTestingController;
  let service: FloorPlansApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(FloorPlansApiService);
  });

  afterEach(() => httpController.verify());

  it('should list the floor plans of an organization', async () => {
    const response = { data: [{ id: 'plan-1' }], meta: {} };
    const result = firstValueFrom(service.list('org-1'));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/${PLANS}` })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should read a floor plan', async () => {
    const result = firstValueFrom(service.read('org-1', 'plan-1'));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/${PLANS}/plan-1` })
      .flush({ id: 'plan-1' });

    expect(await result).toEqual({ id: 'plan-1' });
  });

  it('should create a floor plan', async () => {
    const payload = { data: { name: 'HQ', building: 'Main' }, metadata: {} };
    const result = firstValueFrom(service.create('org-1', payload));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/${PLANS}`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ data: { id: 'plan-1' } });

    expect(await result).toEqual({ id: 'plan-1' });
  });

  it('should rename a floor plan', async () => {
    const payload = { data: { name: 'HQ 2', building: 'Main' }, metadata: {} };
    const result = firstValueFrom(service.update('org-1', 'plan-1', payload));

    const request = httpController.expectOne({
      method: 'PUT',
      url: `${API}/command/${PLANS}/plan-1`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ data: { id: 'plan-1', name: 'HQ 2' } });

    expect(await result).toEqual({ id: 'plan-1', name: 'HQ 2' });
  });

  it('should delete a floor plan', async () => {
    const result = firstValueFrom(service.delete('org-1', 'plan-1'), {
      defaultValue: undefined,
    });

    httpController
      .expectOne({ method: 'DELETE', url: `${API}/command/${PLANS}/plan-1` })
      .flush(null, { status: 204, statusText: 'No Content' });

    await result;
  });

  it('should save a layout with its version', async () => {
    const payload = {
      data: { layout: { floors: [] }, version: 3 },
      metadata: {},
    };
    const result = firstValueFrom(
      service.saveLayout('org-1', 'plan-1', payload)
    );

    const request = httpController.expectOne({
      method: 'PUT',
      url: `${API}/command/${PLANS}/plan-1/layout`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ data: { id: 'plan-1', version: 4 } });

    expect(await result).toEqual({ id: 'plan-1', version: 4 });
  });

  it('should upload an image as multipart request', async () => {
    const file = new Blob(['png'], { type: 'image/png' });
    const result = firstValueFrom(
      service.uploadImage('org-1', 'plan-1', file, 'plan.png')
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/${PLANS}/plan-1/images`,
    });
    const body = request.request.body as FormData;
    expect((body.get('file') as File).name).toBe('plan.png');
    const payload = body.get('payload') as Blob;
    expect(payload.type).toBe('application/json');
    expect(JSON.parse(await payload.text())).toEqual({
      data: { displayName: 'plan.png' },
      metadata: {},
    });
    request.flush({ data: { id: 'img-1', ref: 'attachment:img-1' } });

    expect(await result).toEqual({ id: 'img-1', ref: 'attachment:img-1' });
  });

  it('should download an image as blob', async () => {
    const result = firstValueFrom(
      service.downloadImage('org-1', 'plan-1', 'img-1')
    );

    const request = httpController.expectOne({
      method: 'GET',
      url: `${API}/query/${PLANS}/plan-1/images/img-1`,
    });
    expect(request.request.responseType).toBe('blob');
    request.flush(new Blob(['png']));

    expect(await result).toBeInstanceOf(Blob);
  });

  it('should list the closures of a floor plan', async () => {
    const closures = [
      {
        id: 'c-1',
        floorPlanId: 'plan-1',
        from: '2026-12-24',
        until: '2026-12-31',
      },
    ];
    const result = firstValueFrom(service.closures('org-1', 'plan-1'));

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/${PLANS}/plan-1/closures`,
      })
      .flush(closures);

    expect(await result).toEqual(closures);
  });

  it('should add a closure', async () => {
    const payload = {
      data: { from: '2026-12-24', until: '2026-12-31', reason: 'Holidays' },
      metadata: {},
    };
    const result = firstValueFrom(
      service.addClosure('org-1', 'plan-1', payload)
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/${PLANS}/plan-1/closures`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ data: { id: 'c-1' } });

    expect(await result).toEqual({ id: 'c-1' });
  });

  it('should remove a closure', async () => {
    const result = firstValueFrom(
      service.removeClosure('org-1', 'plan-1', 'c-1'),
      {
        defaultValue: undefined,
      }
    );

    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/${PLANS}/plan-1/closures/c-1`,
      })
      .flush(null, { status: 204, statusText: 'No Content' });

    await result;
  });
});
