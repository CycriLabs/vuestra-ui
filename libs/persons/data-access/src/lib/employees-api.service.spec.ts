import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { EmployeesApiService } from './employees-api.service';

const API = 'https://api.cycrilabs.com/api/business';

describe('EmployeesApiService', () => {
  let httpController: HttpTestingController;
  let service: EmployeesApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(EmployeesApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should list the employees of an organization', async () => {
    const response = { data: [], meta: {} };

    const result = firstValueFrom(
      service.list('org-1', {
        search: 'doe',
        role: 'ADMIN',
        includeFormer: true,
        $skip: 0,
        $top: 25,
      })
    );

    const request = httpController.expectOne(
      req =>
        req.method === 'GET' &&
        req.url === `${API}/query/organizations/org-1/employees`
    );
    expect(request.request.params.get('search')).toBe('doe');
    expect(request.request.params.get('role')).toBe('ADMIN');
    expect(request.request.params.get('includeFormer')).toBe('true');
    expect(request.request.params.get('$top')).toBe('25');
    request.flush(response);

    expect(await result).toEqual(response);
  });

  it('should add an employee', async () => {
    const employee = { employmentId: 'emp-1', firstName: 'Alice' };

    const result = firstValueFrom(
      service.add('org-1', {
        data: { firstName: 'Alice', email: 'alice@example.com' },
        metadata: {},
      })
    );

    httpController
      .expectOne({
        method: 'POST',
        url: `${API}/command/organizations/org-1/employees`,
      })
      .flush({ data: employee });

    expect(await result).toEqual(employee);
  });

  it('should update an employment', async () => {
    const employee = { employmentId: 'emp-1', role: 'ADMIN' };

    const result = firstValueFrom(
      service.update('org-1', 'emp-1', {
        data: { role: 'ADMIN', jobTitle: 'Lead' },
        metadata: {},
      })
    );

    httpController
      .expectOne({
        method: 'PUT',
        url: `${API}/command/organizations/org-1/employees/emp-1`,
      })
      .flush({ data: employee });

    expect(await result).toEqual(employee);
  });

  it('should remove an employment', async () => {
    const result = firstValueFrom(service.remove('org-1', 'emp-1'), {
      defaultValue: undefined,
    });

    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/organizations/org-1/employees/emp-1`,
      })
      .flush(null, { status: 204, statusText: 'No Content' });

    expect(await result).toBeNull();
  });
});
