import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { OrganizationDto } from '@vuestra/persons/api';
import { of } from 'rxjs';
import {
  ORGANIZATIONS_KEYS,
  OrganizationsApiService,
} from './organizations-api.service';
import { OrganizationsRepository } from './organizations-repository';

describe('OrganizationsRepository', () => {
  const organizations = [{ id: 'org-1' }] as OrganizationDto[];
  let list: ReturnType<typeof vi.fn>;
  let repository: OrganizationsRepository;

  beforeEach(() => {
    list = vi.fn(() => of({ data: organizations }));
    TestBed.configureTestingModule({
      providers: [
        provideHttpTesting(),
        { provide: OrganizationsApiService, useValue: { list } },
      ],
    });
    repository = TestBed.inject(OrganizationsRepository);
  });

  it('should cache the organizations themselves under the list key', async () => {
    const queryClient = TestBed.inject(QueryClient);

    const result = await queryClient.fetchQuery(
      repository.organizations('ACTIVE')
    );

    expect(list).toHaveBeenCalledWith('ACTIVE');
    expect(result).toEqual(organizations);
    expect(queryClient.getQueryData(ORGANIZATIONS_KEYS.list('ACTIVE'))).toEqual(
      organizations
    );
  });
});
