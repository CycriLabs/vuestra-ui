import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { AgentSessionsApiService } from './agent-sessions-api.service';

const API = 'https://api.cycrilabs.com/api/business';

describe('AgentSessionsApiService', () => {
  let service: AgentSessionsApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(AgentSessionsApiService);
  });

  afterEach(() => http.verify());

  it('should repeat the parameters with several values', () => {
    const link = 'https://github.com/acme/shop/pull/7';
    service
      .read({ status: ['RUNNING', 'FAILED'], agentRole: ['a', 'b'], link })
      .subscribe();

    const { request } = http.expectOne(
      req => req.url === `${API}/query/agent-sessions`
    );
    expect(request.params.getAll('status')).toEqual(['RUNNING', 'FAILED']);
    expect(request.params.getAll('agentRole')).toEqual(['a', 'b']);
    expect(request.params.get('link')).toBe(link);
  });

  it('should download a file as blob', async () => {
    const result = firstValueFrom(service.downloadFile('s1', 'f1'));
    const content = new Blob(['x']);

    const request = http.expectOne(`${API}/query/agent-sessions/s1/files/f1`);
    expect(request.request.responseType).toBe('blob');
    request.flush(content);

    expect(await result).toBe(content);
  });

  it('should delete a session', () => {
    service.delete('s1').subscribe();

    http
      .expectOne({
        method: 'DELETE',
        url: `${API}/command/agent-sessions/s1`,
      })
      .flush({ metadata: {} });
  });

  it('should link and unlink an issue without a body', () => {
    const url = `${API}/command/agent-sessions/s1/issues/i1`;
    const done = vi.fn();
    service.linkIssue('s1', 'i1').subscribe(done);
    service.unlinkIssue('s1', 'i1').subscribe(done);

    for (const method of ['PUT', 'DELETE']) {
      const request = http.expectOne({ method, url });
      expect(request.request.body).toBeNull();
      request.flush(null, { status: 204, statusText: 'No Content' });
    }
    expect(done).toHaveBeenCalledTimes(2);
  });

  it('should send the new owner without envelope', () => {
    const owner = { ownerType: 'PERSON', ownerId: 'p2' } as const;
    service.transferOwnership('s1', owner).subscribe();

    const { request } = http.expectOne({
      method: 'PUT',
      url: `${API}/command/agent-sessions/s1/access/owner`,
    });
    expect(request.body).toEqual(owner);
  });
});
