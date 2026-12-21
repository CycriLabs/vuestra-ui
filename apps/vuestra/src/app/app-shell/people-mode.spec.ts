import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@vuestra/core/http';
import { EmployeeDto, OrganizationDto } from '@vuestra/persons/api';
import {
  EmployeesApiService,
  OrganizationsApiService,
} from '@vuestra/persons/data-access';
import { of } from 'rxjs';
import { PeopleMode } from './people-mode';

describe('PeopleMode', () => {
  const acme = { id: 'o1', name: 'Acme' } as OrganizationDto;
  const globex = { id: 'o2', name: 'Globex' } as OrganizationDto;
  const ada = {
    personId: 'p1',
    firstName: 'Ada',
    lastName: 'Lovelace',
    jobTitle: 'Engineer',
  } as EmployeeDto;
  let organizations: { list: ReturnType<typeof vi.fn> };
  let employees: { list: ReturnType<typeof vi.fn> };

  function setup() {
    organizations = {
      list: vi.fn(() => of({ data: [acme, globex], meta: {} })),
    };
    // Ada works for both organizations
    employees = { list: vi.fn(() => of({ data: [ada], meta: {} })) };
    TestBed.configureTestingModule({
      providers: [
        { provide: QueryClient, useValue: new QueryClient() },
        { provide: OrganizationsApiService, useValue: organizations },
        { provide: EmployeesApiService, useValue: employees },
      ],
    });
    return TestBed.runInInjectionContext(() => new PeopleMode());
  }

  it('finds organizations by name and their employees', async () => {
    const mode = setup();

    const items = await mode.search({ query: 'ac' });

    expect(organizations.list).toHaveBeenCalledWith('ACTIVE');
    expect(employees.list).toHaveBeenCalledWith('o1', {
      search: 'ac',
      $top: 5,
    });
    expect(employees.list).toHaveBeenCalledWith('o2', {
      search: 'ac',
      $top: 5,
    });
    expect(items).toEqual([
      expect.objectContaining({
        title: 'Acme',
        group: 'commandBar.groups.organizations',
        url: '/organizations/o1',
      }),
      // employed by both organizations, listed once
      expect.objectContaining({
        title: 'Ada Lovelace',
        description: 'Engineer · Acme',
        group: 'commandBar.groups.people',
        url: '/organizations/persons/p1',
      }),
    ]);
  });

  it('reuses the organizations between searches', async () => {
    const mode = setup();

    await mode.search({ query: 'ac' });
    await mode.search({ query: 'acm' });

    expect(organizations.list).toHaveBeenCalledTimes(1);
  });
});
