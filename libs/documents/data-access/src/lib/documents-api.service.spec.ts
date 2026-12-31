import { HttpEventType } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom, lastValueFrom, toArray } from 'rxjs';
import { DocumentsApiService } from './documents-api.service';

const API = 'https://api.cycrilabs.com/api/business';

describe('DocumentsApiService', () => {
  let httpController: HttpTestingController;
  let service: DocumentsApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DocumentsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  async function expectGet(
    result$: ReturnType<typeof firstValueFrom>,
    url: string,
    response: unknown
  ) {
    httpController.expectOne({ method: 'GET', url }).flush(response);
    expect(await result$).toEqual(response);
  }

  it('should fetch documents with the given criteria', async () => {
    await expectGet(
      firstValueFrom(
        service.read({
          $top: 20,
          documentType: 'CONTRACT',
          search: 'lease',
          unfiled: true,
        })
      ),
      `${API}/query/documents?$top=20&documentType=CONTRACT&search=lease&unfiled=true`,
      { data: [], meta: { totalCount: 0 } }
    );
  });

  it('should fetch a single document', async () => {
    await expectGet(
      firstValueFrom(service.readOne('1')),
      `${API}/query/documents/1`,
      { id: '1' }
    );
  });

  it('should download the current and a previous version', async () => {
    const current = firstValueFrom(service.download('1'));
    const previous = firstValueFrom(service.downloadVersion('1', 2));

    httpController
      .expectOne(`${API}/query/documents/1/download`)
      .flush(new Blob(['v3']));
    httpController
      .expectOne(`${API}/query/documents/1/versions/2/download`)
      .flush(new Blob(['v2']));

    expect(await current).toBeInstanceOf(Blob);
    expect(await previous).toBeInstanceOf(Blob);
  });

  it('should fetch versions, tags, folders and statistics', async () => {
    await expectGet(
      firstValueFrom(service.readVersions('1')),
      `${API}/query/documents/1/versions`,
      { data: [] }
    );
    await expectGet(
      firstValueFrom(service.readTags()),
      `${API}/query/documents/tags`,
      { data: [{ name: 'tax', count: 2 }] }
    );
    await expectGet(
      firstValueFrom(service.readFolders()),
      `${API}/query/documents/folders`,
      { data: [] }
    );
    await expectGet(
      firstValueFrom(service.readStatistics()),
      `${API}/query/documents/statistics`,
      { count: 0 }
    );
  });

  it('should upload a document and report the progress', async () => {
    const file = new File(['%PDF'], 'contract.pdf', {
      type: 'application/pdf',
    });
    const events = lastValueFrom(
      service
        .upload(file, { metadata: {}, data: { documentType: 'CONTRACT' } })
        .pipe(toArray())
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/documents/upload`,
    });
    const body = request.request.body as FormData;
    expect((body.get('document') as File).name).toBe('contract.pdf');
    expect(JSON.parse(body.get('payload') as string)).toEqual({
      metadata: {},
      data: { documentType: 'CONTRACT' },
    });
    expect(request.request.reportProgress).toBe(true);

    request.event({ type: HttpEventType.UploadProgress, loaded: 2, total: 4 });
    request.flush({ metadata: {}, data: { id: '1' } });

    expect(await events).toEqual([
      { type: 'progress', loaded: 2, total: 4 },
      { type: 'done', document: { id: '1' } },
    ]);
  });

  it('should upload a new version', async () => {
    const file = new File(['v2'], 'contract-v2.pdf');
    const events = lastValueFrom(
      service.uploadVersion('1', file).pipe(toArray())
    );

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/documents/1/versions`,
    });
    expect((request.request.body as FormData).get('payload')).toBeNull();
    request.flush({ metadata: {}, data: { id: '1', version: 2 } });

    expect(await events).toEqual([
      { type: 'done', document: { id: '1', version: 2 } },
    ]);
  });

  it('should restore a previous version', async () => {
    const restored = firstValueFrom(service.restoreVersion('1', 2));

    const request = httpController.expectOne({
      method: 'POST',
      url: `${API}/command/documents/1/versions/2/restore`,
    });
    expect(request.request.body).toBeFalsy();
    request.flush({ metadata: {}, data: { id: '1', version: 4 } });

    expect(await restored).toEqual({ id: '1', version: 4 });
  });

  it('should update and delete a document', async () => {
    const updated = firstValueFrom(
      service.update('1', { metadata: {}, data: { status: 'PUBLISHED' } })
    );
    const request = httpController.expectOne({
      method: 'PATCH',
      url: `${API}/command/documents/1`,
    });
    expect(request.request.body).toEqual({
      metadata: {},
      data: { status: 'PUBLISHED' },
    });
    request.flush({ metadata: {}, data: { id: '1' } });
    expect(await updated).toEqual({ id: '1' });

    const deleted = firstValueFrom(service.delete('1'));
    httpController
      .expectOne({ method: 'DELETE', url: `${API}/command/documents/1` })
      .flush({ metadata: {} });
    expect(await deleted).toBeUndefined();
  });

  it('should create, update and delete folders', async () => {
    const created = firstValueFrom(
      service.createFolder({ metadata: {}, data: { name: 'Tax' } })
    );
    httpController
      .expectOne({ method: 'POST', url: `${API}/command/documents/folders` })
      .flush({ metadata: {}, data: { id: 'f1' } });
    expect(await created).toEqual({ id: 'f1' });

    const updated = firstValueFrom(
      service.updateFolder('f1', { metadata: {}, data: { clearParent: true } })
    );
    httpController
      .expectOne({
        method: 'PATCH',
        url: `${API}/command/documents/folders/f1`,
      })
      .flush({ metadata: {}, data: { id: 'f1' } });
    expect(await updated).toEqual({ id: 'f1' });

    const deleted = firstValueFrom(service.deleteFolder('f1'));
    httpController
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/documents/folders/f1`,
      })
      .flush({ metadata: {} });
    expect(await deleted).toBeUndefined();
  });
});
