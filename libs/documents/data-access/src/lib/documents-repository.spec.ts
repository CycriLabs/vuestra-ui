import { TestBed } from '@angular/core/testing';
import { QueryClient } from '@vuestra/core/http';
import { DocumentDto } from '@vuestra/documents/api';
import { of, throwError } from 'rxjs';
import { DocumentsApiService } from './documents-api.service';
import { DocumentsRepository } from './documents-repository';

describe('DocumentsRepository', () => {
  const update = vi.fn();
  const invalidateQueries = vi.fn(() => Promise.resolve());
  const fetchQuery = vi.fn();
  const setQueryData = vi.fn();
  const restoreVersion = vi.fn();
  let repository: DocumentsRepository;

  beforeEach(() => {
    update.mockReset();
    fetchQuery.mockReset();
    invalidateQueries.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: DocumentsApiService, useValue: { update, restoreVersion } },
        {
          provide: QueryClient,
          useValue: { invalidateQueries, fetchQuery, setQueryData },
        },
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

  it('should show the restored version and refresh the rest', async () => {
    const restored = { id: '1', version: 4 };
    restoreVersion.mockReturnValue(of(restored));

    const { mutationFn, onSuccess } = repository.restoreVersion();
    const variables = { id: '1', version: 1 };
    const result = await mutationFn?.(variables, undefined as never);
    await onSuccess?.(
      result as DocumentDto,
      variables,
      undefined,
      undefined as never
    );

    expect(restoreVersion).toHaveBeenCalledWith('1', 1);
    expect(setQueryData).toHaveBeenCalledWith(
      ['documents', 'document', '1'],
      restored
    );
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: ['documents'],
    });
  });

  it('should find other documents with the same content', async () => {
    fetchQuery.mockResolvedValue({
      data: [{ id: '1' }, { id: '2' }],
      meta: { totalCount: 2 },
    });

    const duplicates = await repository.duplicates({
      id: '1',
      contentHash: 'abc',
    } as DocumentDto);

    expect(duplicates).toEqual([{ id: '2' }]);
    expect(fetchQuery.mock.calls[0][0].queryKey).toEqual([
      'documents',
      'list',
      { contentHash: 'abc', $top: 20 },
    ]);
  });

  it('should not look for duplicates without content hash', async () => {
    expect(
      await repository.duplicates({ id: '1', contentHash: null } as DocumentDto)
    ).toEqual([]);
    expect(fetchQuery).not.toHaveBeenCalled();
  });
});
