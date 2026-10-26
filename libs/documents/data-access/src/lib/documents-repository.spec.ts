import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@eam-js/core/http';
import { of, throwError } from 'rxjs';
import { DocumentsApiService } from './documents-api.service';
import { DocumentsRepository } from './documents-repository';

describe('DocumentsRepository', () => {
  const update = vi.fn();
  const invalidateQueries = vi.fn(() => Promise.resolve());
  let repository: DocumentsRepository;

  beforeEach(() => {
    update.mockReset();
    invalidateQueries.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: DocumentsApiService, useValue: { update } },
        { provide: QueryClient, useValue: { invalidateQueries } },
      ],
    });
    repository = TestBed.inject(DocumentsRepository);
  });

  function updateDocuments(ids: string[]) {
    const { mutationFn } = repository.updateDocuments();
    if (!mutationFn) {
      throw new Error('mutationFn missing');
    }
    return mutationFn(
      ids.map(id => ({ id, payload: { tags: ['tax'] } })),
      undefined as never
    );
  }

  it('should update each document and resolve with the failed ones', async () => {
    update.mockImplementation((id: string) =>
      id === '2' ? throwError(() => new Error('not found')) : of({ id })
    );

    expect(await updateDocuments(['1', '2', '3'])).toEqual(['2']);
    expect(update).toHaveBeenCalledTimes(3);
    expect(update).toHaveBeenCalledWith('1', {
      metadata: {},
      data: { tags: ['tax'] },
    });
  });

  it('should fail if no document could be updated', async () => {
    update.mockReturnValue(throwError(() => new Error('not found')));

    await expect(updateDocuments(['1', '2'])).rejects.toThrow('not found');
  });
});
