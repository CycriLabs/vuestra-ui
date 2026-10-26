import { HttpContext, HttpEventType } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable } from 'rxjs';
import { provideHttp } from '../http.providers';
import { HeaderParameter, PathParameter, QueryParameter } from './parameters';
import { RequestBuilder } from './request-builder.service';

describe('RequestBuilderService', () => {
  let builder: RequestBuilder;
  let httpTesting: HttpTestingController;

  async function assertHttpRequest(
    payload$: Observable<unknown>,
    expectedMethod: string,
    expectedUrl: string
  ) {
    const payload = firstValueFrom(payload$);

    const req = httpTesting.expectOne({
      method: expectedMethod,
      url: expectedUrl,
    });

    req.flush({});

    expect(await payload).toEqual({});
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttp({
          apiGateway: 'https://eam.cycrilabs.com/api',
          apiUrl: 'https://eam.cycrilabs.com/api',
          batchesUrl: 'https://eam.cycrilabs.com/batches',
        }),
        provideHttpClientTesting(),
      ],
    });

    builder = TestBed.inject(RequestBuilder);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Verify that none of the tests make any extra HTTP requests.
    httpTesting.verify();
  });

  describe('HTTP verbs', () => {
    it('should execute via GET', async () => {
      const payload$ = builder.get('{api}/projects');

      await assertHttpRequest(
        payload$,
        'GET',
        'https://eam.cycrilabs.com/api/projects'
      );
    });

    it('should execute via POST', async () => {
      const payload$ = builder.post('{api}/projects', {
        value: { id: 'test-123' },
      });

      await assertHttpRequest(
        payload$,
        'POST',
        'https://eam.cycrilabs.com/api/projects'
      );
    });

    it('should execute via PATCH', async () => {
      const payload$ = builder.patch('{api}/projects', {
        value: { id: 'test-123' },
      });

      await assertHttpRequest(
        payload$,
        'PATCH',
        'https://eam.cycrilabs.com/api/projects'
      );
    });

    it('should execute via PUT', async () => {
      const payload$ = builder.put('{api}/projects', {
        value: { id: 'test-123' },
      });

      await assertHttpRequest(
        payload$,
        'PUT',
        'https://eam.cycrilabs.com/api/projects'
      );
    });

    it('should execute via DELETE', async () => {
      const payload$ = builder.delete('{api}/projects');

      await assertHttpRequest(
        payload$,
        'DELETE',
        'https://eam.cycrilabs.com/api/projects'
      );
    });
  });

  describe('HTTP request building', () => {
    describe('Path parameters', () => {
      it('should build request with single path parameter', async () => {
        const request = builder.request(
          'GET',
          '{api}/projects/{projectId}',
          undefined,
          {
            path: { projectId: 'test' },
          }
        );

        await assertHttpRequest(
          request,
          'GET',
          'https://eam.cycrilabs.com/api/projects/test'
        );
      });

      it('should build request with multiple path parameters', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/projects/{projectId}/tasks/{taskId}',
          undefined,
          {
            path: { projectId: 'proj-123', taskId: 'task-456' },
          }
        );

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects/proj-123/tasks/task-456'
        );
      });

      it('should URL-encode special characters in path parameters', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/search/{query}',
          undefined,
          {
            path: { query: 'test & special characters' },
          }
        );

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/search/test%20%26%20special%20characters'
        );
      });
    });

    describe('Query parameters', () => {
      it('should build request with single query parameter', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          query: { limit: 10 },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects?limit=10'
        );
      });

      it('should build request with multiple query parameters', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          query: { limit: 10, offset: 20, status: 'active' },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects?limit=10&offset=20&status=active'
        );
      });

      it('should build request with array query parameter (exploded)', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          query: { ids: ['id1', 'id2', 'id3'] },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects?ids=id1&ids=id2&ids=id3'
        );
      });

      it('should filter out null and undefined values from array query parameters', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          query: { ids: ['id1', null, 'id2', undefined, 'id3'] },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects?ids=id1&ids=id2&ids=id3'
        );
      });

      it('should skip query parameter when array contains only null/undefined values', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          query: { ids: [null, undefined] },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects'
        );
      });

      it('should build request with object query parameter', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          query: { filter: { name: 'John', age: 30 } },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects?name=John&age=30'
        );
      });

      it('should skip null and undefined values in query parameters', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          query: { limit: 10, offset: null, status: undefined },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects?limit=10'
        );
      });
    });

    describe('Header parameters', () => {
      it('should build request with single header parameter', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          header: { 'X-Custom-Header': 'custom-value' },
        });

        const payload = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects'
        );
        expect(req.request.headers.get('X-Custom-Header')).toBe('custom-value');
        req.flush({});
        await payload;
      });

      it('should build request with multiple header parameters', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          header: {
            'X-Request-Id': 'req-123',
            'X-Correlation-Id': 'corr-456',
          },
        });

        const payload = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects'
        );
        expect(req.request.headers.get('X-Request-Id')).toBe('req-123');
        expect(req.request.headers.get('X-Correlation-Id')).toBe('corr-456');
        req.flush({});
        await payload;
      });

      it('should skip null and undefined header values', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          header: {
            'X-Valid-Header': 'value',
            'X-Null-Header': null,
            'X-Undefined-Header': undefined,
          },
        });

        const payload = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects'
        );
        expect(req.request.headers.get('X-Valid-Header')).toBe('value');
        expect(req.request.headers.has('X-Null-Header')).toBe(false);
        expect(req.request.headers.has('X-Undefined-Header')).toBe(false);
        req.flush({});
        await payload;
      });
    });

    describe('Request body', () => {
      it('should build POST request with JSON body', async () => {
        const payload = { id: 'test-123', name: 'Test Project' };
        const payload$ = builder.request('POST', '{api}/projects', {
          value: payload,
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects'
        );
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(payload);
        expect(req.request.headers.get('Content-Type')).toBe(
          'application/json'
        );
        req.flush({});
        await result;
      });

      it('should build PUT request with JSON body', async () => {
        const payload = { id: 'test-123', name: 'Updated Project' };
        const payload$ = builder.request(
          'PUT',
          '{api}/projects/{projectId}',
          { value: payload },
          { path: { projectId: 'test-123' } }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects/test-123'
        );
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(payload);
        expect(req.request.headers.get('Content-Type')).toBe(
          'application/json'
        );
        req.flush({});
        await result;
      });

      it('should build PATCH request with JSON body', async () => {
        const payload = { name: 'Patched Name' };
        const payload$ = builder.request(
          'PATCH',
          '{api}/projects/{projectId}',
          { value: payload },
          { path: { projectId: 'test-123' } }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects/test-123'
        );
        expect(req.request.method).toBe('PATCH');
        expect(req.request.body).toEqual(payload);
        expect(req.request.headers.get('Content-Type')).toBe(
          'application/json'
        );
        req.flush({});
        await result;
      });

      it('should build DELETE request without body', async () => {
        const payload$ = builder.request(
          'DELETE',
          '{api}/projects/{projectId}',
          undefined,
          { path: { projectId: 'test-123' } }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects/test-123'
        );
        expect(req.request.method).toBe('DELETE');
        expect(req.request.body).toBeNull();
        req.flush({});
        await result;
      });

      it('should build request with custom content type', async () => {
        const payload = '<xml>data</xml>';
        const payload$ = builder.request('POST', '{api}/data', {
          value: payload,
          contentType: 'application/xml',
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne('https://eam.cycrilabs.com/api/data');
        expect(req.request.body).toBe(payload);
        expect(req.request.headers.get('Content-Type')).toBe('application/xml');
        req.flush({});
        await result;
      });

      it('should not set Content-Type header for FormData', async () => {
        const formData = new FormData();
        formData.append('file', new Blob(['content']), 'test.txt');
        const payload$ = builder.request('POST', '{api}/upload', {
          value: formData,
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/upload'
        );
        expect(req.request.body).toBe(formData);
        expect(req.request.headers.has('Content-Type')).toBe(false);
        req.flush({});
        await result;
      });
    });

    describe('Combined parameters', () => {
      it('should build request with path and query parameters', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/projects/{projectId}/tasks',
          undefined,
          {
            path: { projectId: 'proj-123' },
            query: { limit: 50, status: 'active' },
          }
        );

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/projects/proj-123/tasks?limit=50&status=active'
        );
      });

      it('should build request with path and header parameters', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/projects/{projectId}',
          undefined,
          {
            path: { projectId: 'proj-123' },
            header: { 'X-Request-Id': 'req-789' },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects/proj-123'
        );
        expect(req.request.url).toContain('/projects/proj-123');
        expect(req.request.headers.get('X-Request-Id')).toBe('req-789');
        req.flush({});
        await result;
      });

      it('should build request with all parameter types', async () => {
        const payload = { id: 'test-123' };
        const payload$ = builder.request(
          'POST',
          '{api}/projects/{projectId}/actions',
          { value: payload },
          {
            path: { projectId: 'proj-123' },
            query: { notify: true },
            header: { 'X-Idempotency-Key': 'key-123' },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/projects/proj-123/actions')
        );
        expect(req.request.url).toContain('/projects/proj-123/actions');
        expect(req.request.params.get('notify')).toBe('true');
        expect(req.request.headers.get('X-Idempotency-Key')).toBe('key-123');
        expect(req.request.body).toEqual(payload);
        req.flush({});
        await result;
      });
    });

    describe('Request options', () => {
      it('should set Accept header when specified', async () => {
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          accept: 'application/vnd.api+json',
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects'
        );
        expect(req.request.headers.get('Accept')).toBe(
          'application/vnd.api+json'
        );
        req.flush({});
        await result;
      });

      it('should set response type when specified', async () => {
        const payload$ = builder.request('GET', '{api}/export', undefined, {
          responseType: 'blob',
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/export'
        );
        expect(req.request.responseType).toBe('blob');
        req.flush(new Blob());
        await result;
      });

      it('should set reportProgress when specified', async () => {
        const payload$ = builder.request(
          'POST',
          '{api}/upload',
          { value: { data: 'test' } },
          {
            reportProgress: true,
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/upload'
        );
        expect(req.request.reportProgress).toBe(true);
        req.flush({});
        await result;
      });

      it('should emit progress and response events', async () => {
        const events: HttpEventType[] = [];
        const done = new Promise<void>(resolve =>
          builder
            .events(
              'POST',
              '{api}/upload',
              { value: new FormData() },
              { reportProgress: true }
            )
            .subscribe({
              next: event => events.push(event.type),
              complete: resolve,
            })
        );

        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/upload'
        );
        req.event({ type: HttpEventType.UploadProgress, loaded: 1, total: 2 });
        req.flush({});
        await done;

        expect(events).toEqual([
          HttpEventType.Sent,
          HttpEventType.UploadProgress,
          HttpEventType.Response,
        ]);
      });

      it('should include HttpContext when provided', async () => {
        const context = new HttpContext();
        const payload$ = builder.request('GET', '{api}/projects', undefined, {
          context,
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects'
        );
        expect(req.request.context).toBe(context);
        req.flush({});
        await result;
      });
    });

    describe('PathParameter with options', () => {
      it('should use simple style by default', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{ids}',
          undefined,
          {
            path: {
              ids: new PathParameter('ids', ['id1', 'id2', 'id3']),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/id1,id2,id3')
        );
        expect(req.request.url).toContain('/items/id1,id2,id3');
        req.flush({});
        await result;
      });

      it('should use simple style with explode=true', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{ids}',
          undefined,
          {
            path: {
              ids: new PathParameter('ids', ['id1', 'id2', 'id3'], {
                style: 'simple',
                explode: true,
              }),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/id1,id2,id3')
        );
        expect(req.request.url).toContain('/items/id1,id2,id3');
        req.flush({});
        await result;
      });

      it('should use label style without explode', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{ids}',
          undefined,
          {
            path: {
              ids: new PathParameter('ids', ['id1', 'id2', 'id3'], {
                style: 'label',
                explode: false,
              }),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/.id1,id2,id3')
        );
        expect(req.request.url).toContain('/items/.id1,id2,id3');
        req.flush({});
        await result;
      });

      it('should use label style with explode=true', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{ids}',
          undefined,
          {
            path: {
              ids: new PathParameter('ids', ['id1', 'id2', 'id3'], {
                style: 'label',
                explode: true,
              }),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/.id1.id2.id3')
        );
        expect(req.request.url).toContain('/items/.id1.id2.id3');
        req.flush({});
        await result;
      });

      it('should use matrix style without explode', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{ids}',
          undefined,
          {
            path: {
              ids: new PathParameter('ids', ['id1', 'id2', 'id3'], {
                style: 'matrix',
                explode: false,
              }),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/;ids=id1,id2,id3')
        );
        expect(req.request.url).toContain('/items/;ids=id1,id2,id3');
        req.flush({});
        await result;
      });

      it('should use matrix style with explode=true for array', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{ids}',
          undefined,
          {
            path: {
              ids: new PathParameter('ids', ['id1', 'id2', 'id3'], {
                style: 'matrix',
                explode: true,
              }),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/;ids=id1;ids=id2;ids=id3')
        );
        expect(req.request.url).toContain('/items/;ids=id1;ids=id2;ids=id3');
        req.flush({});
        await result;
      });

      it('should use matrix style with explode=true for object', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{filter}',
          undefined,
          {
            path: {
              filter: new PathParameter(
                'filter',
                { role: 'admin', status: 'active' },
                { style: 'matrix', explode: true }
              ),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/;role=admin;status=active')
        );
        expect(req.request.url).toContain('/items/;role=admin;status=active');
        req.flush({});
        await result;
      });

      it('should use matrix style without explode for object', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/items/{filter}',
          undefined,
          {
            path: {
              filter: new PathParameter(
                'filter',
                { role: 'admin', status: 'active' },
                { style: 'matrix', explode: false }
              ),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/items/;filter=role,admin,status,active')
        );
        expect(req.request.url).toContain(
          '/items/;filter=role,admin,status,active'
        );
        req.flush({});
        await result;
      });

      it('should skip URL encoding when skipEncode=true', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/proxy/{url}',
          undefined,
          {
            path: {
              url: new PathParameter(
                'url',
                'https://example.com/path?query=value',
                { skipEncode: true }
              ),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/proxy/https://example.com/path?query=value')
        );
        expect(req.request.url).toContain(
          '/proxy/https://example.com/path?query=value'
        );
        req.flush({});
        await result;
      });

      it('should URL-encode by default when skipEncode=false', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/search/{term}',
          undefined,
          {
            path: {
              term: new PathParameter('term', 'test & search', {
                skipEncode: false,
              }),
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(r =>
          r.url.includes('/search/test%20%26%20search')
        );
        expect(req.request.url).toContain('/search/test%20%26%20search');
        req.flush({});
        await result;
      });
    });

    describe('QueryParameter with options', () => {
      it('should use form style with explode=true by default for array', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            ids: new QueryParameter('ids', ['id1', 'id2', 'id3']),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?ids=id1&ids=id2&ids=id3'
        );
      });

      it('should use form style with explode=false for array', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            ids: new QueryParameter('ids', ['id1', 'id2', 'id3'], {
              style: 'form',
              explode: false,
            }),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?ids=id1,id2,id3'
        );
      });

      it('should use spaceDelimited style for array', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            tags: new QueryParameter('tags', ['tag1', 'tag2', 'tag3'], {
              style: 'spaceDelimited',
              explode: false,
            }),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?tags=tag1%20tag2%20tag3'
        );
      });

      it('should use pipeDelimited style for array', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            categories: new QueryParameter(
              'categories',
              ['cat1', 'cat2', 'cat3'],
              { style: 'pipeDelimited', explode: false }
            ),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?categories=cat1%7Ccat2%7Ccat3'
        );
      });

      it('should use deepObject style for object', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            filter: new QueryParameter(
              'filter',
              { name: 'John', age: 30, city: 'NYC' },
              { style: 'deepObject' }
            ),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?filter%5Bname%5D=John&filter%5Bage%5D=30&filter%5Bcity%5D=NYC'
        );
      });

      it('should use form style with explode=true for object', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            filter: new QueryParameter(
              'filter',
              { role: 'admin', status: 'active' },
              { style: 'form', explode: true }
            ),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?role=admin&status=active'
        );
      });

      it('should use form style with explode=false for object', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            filter: new QueryParameter(
              'filter',
              { role: 'admin', status: 'active' },
              { style: 'form', explode: false }
            ),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?filter=role,admin,status,active'
        );
      });

      it('should handle null and undefined in object with deepObject style', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          query: {
            filter: new QueryParameter(
              'filter',
              { name: 'John', age: null, city: undefined },
              { style: 'deepObject' }
            ),
          },
        });

        await assertHttpRequest(
          payload$,
          'GET',
          'https://eam.cycrilabs.com/api/items?filter%5Bname%5D=John'
        );
      });
    });

    describe('HeaderParameter with options', () => {
      it('should use simple style by default', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          header: {
            'X-Custom-Ids': new HeaderParameter('X-Custom-Ids', [
              'id1',
              'id2',
              'id3',
            ]),
          },
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/items'
        );
        // Arrays in headers create multiple header entries
        expect(req.request.headers.getAll('X-Custom-Ids')).toEqual([
          'id1',
          'id2',
          'id3',
        ]);
        req.flush({});
        await result;
      });

      it('should use simple style with explode=false for array', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          header: {
            'X-Tags': new HeaderParameter('X-Tags', ['tag1', 'tag2', 'tag3'], {
              style: 'simple',
              explode: false,
            }),
          },
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/items'
        );
        // Arrays in headers create multiple header entries
        expect(req.request.headers.getAll('X-Tags')).toEqual([
          'tag1',
          'tag2',
          'tag3',
        ]);
        req.flush({});
        await result;
      });

      it('should use simple style for object without explode', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          header: {
            'X-Metadata': new HeaderParameter(
              'X-Metadata',
              { key1: 'value1', key2: 'value2' },
              { style: 'simple', explode: false }
            ),
          },
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/items'
        );
        expect(req.request.headers.get('X-Metadata')).toBe(
          'key1,value1,key2,value2'
        );
        req.flush({});
        await result;
      });

      it('should use simple style for object with explode=true', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          header: {
            'X-Metadata': new HeaderParameter(
              'X-Metadata',
              { key1: 'value1', key2: 'value2' },
              { style: 'simple', explode: true }
            ),
          },
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/items'
        );
        expect(req.request.headers.get('X-Metadata')).toBe(
          'key1=value1,key2=value2'
        );
        req.flush({});
        await result;
      });

      it('should handle multiple header values when array elements are provided separately', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          header: {
            'X-Values': new HeaderParameter('X-Values', [
              'value1',
              'value2',
              'value3',
            ]),
          },
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/items'
        );
        // Arrays in headers create multiple header entries
        expect(req.request.headers.getAll('X-Values')).toEqual([
          'value1',
          'value2',
          'value3',
        ]);
        req.flush({});
        await result;
      });

      it('should skip null and undefined values in headers', async () => {
        const payload$ = builder.request('GET', '{api}/items', undefined, {
          header: {
            'X-Valid': new HeaderParameter('X-Valid', 'value'),
            'X-Null': new HeaderParameter('X-Null', null),
            'X-Undefined': new HeaderParameter('X-Undefined', undefined),
          },
        });

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/items'
        );
        expect(req.request.headers.get('X-Valid')).toBe('value');
        expect(req.request.headers.has('X-Null')).toBe(false);
        expect(req.request.headers.has('X-Undefined')).toBe(false);
        req.flush({});
        await result;
      });
    });

    describe('Mixed parameter types', () => {
      it('should handle combination of Parameter instances and plain values', async () => {
        const payload$ = builder.request(
          'GET',
          '{api}/projects/{projectId}/items/{itemId}',
          undefined,
          {
            path: {
              projectId: 'proj-123', // Plain value
              itemId: new PathParameter('itemId', 'item-456'), // Parameter instance
            },
            query: {
              limit: 50, // Plain value
              tags: new QueryParameter('tags', ['tag1', 'tag2'], {
                explode: false,
              }), // Parameter instance
            },
            header: {
              'X-Simple': 'simple-value', // Plain value
              'X-Complex': new HeaderParameter('X-Complex', ['val1', 'val2']), // Parameter instance
            },
          }
        );

        const result = firstValueFrom(payload$);
        const req = httpTesting.expectOne(
          'https://eam.cycrilabs.com/api/projects/proj-123/items/item-456?limit=50&tags=tag1,tag2'
        );
        expect(req.request.headers.get('X-Simple')).toBe('simple-value');
        // Arrays in headers create multiple entries
        expect(req.request.headers.getAll('X-Complex')).toEqual([
          'val1',
          'val2',
        ]);
        req.flush({});
        await result;
      });
    });
  });
});
