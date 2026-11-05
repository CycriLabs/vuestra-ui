import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { ProjectAttachmentsApiService } from './project-attachments-api.service';

describe('ProjectAttachmentsApiService', () => {
  let service: ProjectAttachmentsApiService;
  let httpController: HttpTestingController;

  const file = new File(['test'], 'test.txt', { type: 'text/plain' });
  const attachment = {
    id: 'a1',
    displayName: 'Test',
    originalName: 'test.txt',
    mimeType: 'text/plain',
    size: 4,
    creator: 'user',
    created: '2026-10-21T12:00:00',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(ProjectAttachmentsApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  describe('project attachments', () => {
    it('should fetch the attachments', async () => {
      const response = { data: [attachment], meta: {} };

      const result = firstValueFrom(service.list('my-project'));

      httpController
        .expectOne({
          method: 'GET',
          url: `https://api.cycrilabs.com/api/business/query/projects/my-project/attachments`,
        })
        .flush(response);

      expect(await result).toEqual(response);
    });

    it('should download an attachment', async () => {
      const response = new Blob(['test'], { type: 'text/plain' });

      const result = firstValueFrom(service.download('my-project', 'a1'));

      const req = httpController.expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/attachments/a1/download`,
      });
      expect(req.request.responseType).toBe('blob');
      req.flush(response);

      expect(await result).toBeInstanceOf(Blob);
    });

    it('should upload an attachment', async () => {
      const result = firstValueFrom(service.upload('my-project', file, 'Test'));

      const req = httpController.expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/attachments`,
      });
      const body = req.request.body as FormData;
      expect((body.get('file') as File).name).toBe('test.txt');
      expect(JSON.parse(body.get('payload') as string)).toEqual({
        data: { displayName: 'Test' },
        metadata: {},
      });
      req.flush({ data: attachment, metadata: {} });

      expect(await result).toEqual(attachment);
    });

    it('should upload an attachment without a display name', async () => {
      const result = firstValueFrom(service.upload('my-project', file));

      const req = httpController.expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/attachments`,
      });
      const body = req.request.body as FormData;
      expect(JSON.parse(body.get('payload') as string)).toEqual({
        data: {},
        metadata: {},
      });
      req.flush({ data: attachment, metadata: {} });

      expect(await result).toEqual(attachment);
    });

    it('should delete an attachment', async () => {
      const result = firstValueFrom(service.remove('my-project', 'a1'));

      httpController
        .expectOne({
          method: 'DELETE',
          url: `https://api.cycrilabs.com/api/business/command/projects/my-project/attachments/a1`,
        })
        .flush(null);

      expect(await result).toBeNull();
    });
  });

  describe('issue attachments', () => {
    it('should fetch the attachments', async () => {
      const response = { data: [attachment], meta: {} };

      const result = firstValueFrom(service.listForIssue('my-project', 'MP-1'));

      httpController
        .expectOne({
          method: 'GET',
          url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues/MP-1/attachments`,
        })
        .flush(response);

      expect(await result).toEqual(response);
    });

    it('should download an attachment', async () => {
      const response = new Blob(['test'], { type: 'text/plain' });

      const result = firstValueFrom(
        service.downloadForIssue('my-project', 'MP-1', 'a1')
      );

      const req = httpController.expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/projects/my-project/issues/MP-1/attachments/a1/download`,
      });
      expect(req.request.responseType).toBe('blob');
      req.flush(response);

      expect(await result).toBeInstanceOf(Blob);
    });

    it('should upload an attachment', async () => {
      const result = firstValueFrom(
        service.uploadForIssue('my-project', 'MP-1', file, 'Test')
      );

      const req = httpController.expectOne({
        method: 'POST',
        url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/MP-1/attachments`,
      });
      const body = req.request.body as FormData;
      expect((body.get('file') as File).name).toBe('test.txt');
      expect(JSON.parse(body.get('payload') as string)).toEqual({
        data: { displayName: 'Test' },
        metadata: {},
      });
      req.flush({ data: attachment, metadata: {} });

      expect(await result).toEqual(attachment);
    });

    it('should delete an attachment', async () => {
      const result = firstValueFrom(
        service.removeForIssue('my-project', 'MP-1', 'a1')
      );

      httpController
        .expectOne({
          method: 'DELETE',
          url: `https://api.cycrilabs.com/api/business/command/projects/my-project/issues/MP-1/attachments/a1`,
        })
        .flush(null);

      expect(await result).toBeNull();
    });
  });
});
