import { HttpTestingController } from '@angular/common/http/testing';
import { Service } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import {
  PropertyDefinition,
  SavePropertyDefinition,
} from '@vuestra/properties/api';
import { firstValueFrom } from 'rxjs';
import {
  PROPERTY_DEFINITIONS_KEYS,
  PropertyDefinitionsRepository,
} from './property-definitions-repository';

const API = 'https://api.cycrilabs.com/api/business';
const DEFINITIONS = 'organizations/org-1/properties/desk';

@Service()
class DeskPropertiesRepository extends PropertyDefinitionsRepository {
  protected readonly scope = 'desk';
  protected readonly endpoints = {
    query: '{api}/business/query/organizations/{id}/properties/desk',
    command: '{api}/business/command/organizations/{id}/properties/desk',
  };
}

const MONITOR: PropertyDefinition = {
  key: 'monitor',
  name: 'Monitor',
  type: 'CHECKBOX',
  required: false,
  position: 0,
};
const SAVE: SavePropertyDefinition = {
  name: 'Monitor',
  type: 'CHECKBOX',
  required: false,
};

describe('PropertyDefinitionsRepository', () => {
  let httpController: HttpTestingController;
  let repository: DeskPropertiesRepository;
  const path = { id: 'org-1' };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    httpController = TestBed.inject(HttpTestingController);
    repository = TestBed.inject(DeskPropertiesRepository);
  });

  afterEach(() => httpController.verify());

  it('should key the definitions by scope and owner', () => {
    expect(repository.queryKey(path)).toEqual([
      ...PROPERTY_DEFINITIONS_KEYS.scope('desk'),
      path,
    ]);
    expect(repository.definitions(path).queryKey).toEqual(
      repository.queryKey(path)
    );
  });

  it('should list the definitions', async () => {
    const result = firstValueFrom(repository.list(path));

    httpController
      .expectOne({ method: 'GET', url: `${API}/query/${DEFINITIONS}` })
      .flush([MONITOR]);

    expect(await result).toEqual([MONITOR]);
  });

  it('should create a definition', async () => {
    const result = firstValueFrom(repository.create(path, SAVE));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/${DEFINITIONS}`,
    });
    expect(request.request.body).toEqual({ data: SAVE, metadata: {} });
    request.flush({ data: MONITOR });

    expect(await result).toEqual(MONITOR);
  });

  it('should update a definition by its key', async () => {
    const result = firstValueFrom(repository.update(path, 'monitor', SAVE));

    const request = httpController.expectOne({
      method: 'PUT',
      url: `${API}/command/${DEFINITIONS}/monitor`,
    });
    expect(request.request.body).toEqual({ data: SAVE, metadata: {} });
    request.flush({ data: MONITOR });

    expect(await result).toEqual(MONITOR);
  });

  it('should delete a definition by its key', async () => {
    const result = firstValueFrom(repository.delete(path, 'monitor'), {
      defaultValue: undefined,
    });

    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/${DEFINITIONS}/monitor`,
      })
      .flush(null);

    await result;
  });

  it('should reorder the definitions', async () => {
    const result = firstValueFrom(
      repository.reorder(path, ['zone', 'monitor'])
    );

    const request = httpController.expectOne({
      method: 'PUT',
      url: `${API}/command/${DEFINITIONS}`,
    });
    expect(request.request.body).toEqual({
      data: { keys: ['zone', 'monitor'] },
      metadata: {},
    });
    request.flush({ data: [MONITOR] });

    expect(await result).toEqual([MONITOR]);
  });
});
