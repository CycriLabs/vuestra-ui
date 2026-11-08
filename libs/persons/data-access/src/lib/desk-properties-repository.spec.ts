import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { PROPERTY_DEFINITIONS_KEYS } from '@vuestra/properties/data-access';
import { firstValueFrom } from 'rxjs';
import { DeskPropertiesRepository } from './desk-properties-repository';

const API = 'https://api.cycrilabs.com/api/business';

describe('DeskPropertiesRepository', () => {
  let httpController: HttpTestingController;
  let repository: DeskPropertiesRepository;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    repository = TestBed.inject(DeskPropertiesRepository);
  });

  afterEach(() => httpController.verify());

  it('should read the desk properties of an organization', async () => {
    const path = DeskPropertiesRepository.path('org-1');
    const result = firstValueFrom(repository.list(path));

    httpController
      .expectOne({
        method: 'GET',
        url: `${API}/query/organizations/org-1/properties/desk`,
      })
      .flush([]);

    expect(await result).toEqual([]);
    expect(repository.queryKey(path)).toEqual([
      ...PROPERTY_DEFINITIONS_KEYS.scope('desk'),
      { id: 'org-1', type: 'DESK' },
    ]);
  });

  it('should read the properties of parking spaces by their type', async () => {
    const result = firstValueFrom(
      repository.list(DeskPropertiesRepository.path('org-1', 'PARKING_SPACE'))
    );

    httpController
      .expectOne(
        req =>
          req.url === `${API}/query/organizations/org-1/properties/desk` &&
          req.params.get('type') === 'PARKING_SPACE'
      )
      .flush([]);

    expect(await result).toEqual([]);
  });

  it('should update a desk property by its key', async () => {
    const path = DeskPropertiesRepository.path('org-1');
    const result = firstValueFrom(
      repository.update(path, 'monitor', {
        name: 'Monitor',
        type: 'CHECKBOX',
        required: false,
      })
    );

    httpController
      .expectOne({
        method: 'PUT',
        url: `${API}/command/organizations/org-1/properties/desk/monitor`,
      })
      .flush({ data: { key: 'monitor' } });

    expect(await result).toEqual({ key: 'monitor' });
  });
});
