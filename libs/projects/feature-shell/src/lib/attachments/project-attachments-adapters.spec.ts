import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { PROJECT_ATTACHMENTS_KEYS } from '@vuestra/projects/data-access';
import { firstValueFrom } from 'rxjs';
import { ProjectAttachmentsAdapters } from './project-attachments-adapters';

const QUERY_URL =
  'https://api.cycrilabs.com/api/business/query/projects/my-project/attachments';
const COMMAND_URL =
  'https://api.cycrilabs.com/api/business/command/projects/my-project/attachments';

describe('ProjectAttachmentsAdapters', () => {
  let adapters: ProjectAttachmentsAdapters;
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              'projects.attachmentErrors.projectNotFound': 'Project gone',
              'projects.attachmentErrors.issueNotFound': 'Issue gone',
              'projects.attachmentErrors.attachmentNotFound': 'Attachment gone',
              'projects.attachmentErrors.tooLarge': 'Too large',
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    adapters = TestBed.inject(ProjectAttachmentsAdapters);
  });

  afterEach(() => {
    httpController.verify();
  });

  function fail(url: string, status: number, method = 'GET') {
    httpController
      .expectOne({ method, url })
      .flush(null, { status, statusText: 'Error' });
  }

  describe('project', () => {
    const adapter = () => adapters.project('my-project');

    it('should use the query key of the project attachments', () => {
      expect(adapter().queryKey).toEqual(
        PROJECT_ATTACHMENTS_KEYS.project('my-project')
      );
    });

    it('should list the attachments', async () => {
      const result = firstValueFrom(adapter().list());

      httpController
        .expectOne({ method: 'GET', url: QUERY_URL })
        .flush({ data: [attachment], meta: {} });

      expect(await result).toEqual([attachment]);
    });

    it('should explain a missing project', async () => {
      const result = firstValueFrom(adapter().list());

      fail(QUERY_URL, 404);

      await expect(result).rejects.toEqual(
        expect.objectContaining({ message: 'Project gone', status: 404 })
      );
    });

    it('should upload a file with its display name', async () => {
      const result = firstValueFrom(adapter().upload(file, 'Test'));

      const request = httpController.expectOne({
        method: 'POST',
        url: COMMAND_URL,
      });
      const body = request.request.body as FormData;
      expect(body.get('file')).toEqual(file);
      expect(JSON.parse(body.get('payload') as string).data).toEqual({
        displayName: 'Test',
      });
      request.flush({ data: attachment });

      expect(await result).toEqual(attachment);
    });

    it('should explain a file that is too large', async () => {
      const result = firstValueFrom(adapter().upload(file));

      fail(COMMAND_URL, 413, 'POST');

      const error = await result.catch(e => e);
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toEqual(
        expect.objectContaining({ message: 'Too large', status: 413 })
      );
    });

    it('should download an attachment', async () => {
      const content = new Blob(['test']);
      const result = firstValueFrom(adapter().download(attachment));

      httpController
        .expectOne({ method: 'GET', url: `${QUERY_URL}/a1/download` })
        .flush(content);

      expect(await result).toEqual(content);
    });

    it('should explain a missing attachment', async () => {
      const result = firstValueFrom(adapter().download(attachment));

      fail(`${QUERY_URL}/a1/download`, 404);

      await expect(result).rejects.toEqual(
        expect.objectContaining({ message: 'Attachment gone' })
      );
    });

    it('should remove an attachment', async () => {
      const result = firstValueFrom(adapter().remove(attachment), {
        defaultValue: undefined,
      });

      httpController
        .expectOne({ method: 'DELETE', url: `${COMMAND_URL}/a1` })
        .flush(null);

      await expect(result).resolves.toBeNull();
    });

    it('should keep other errors', async () => {
      const result = firstValueFrom(adapter().remove(attachment));

      fail(`${COMMAND_URL}/a1`, 500, 'DELETE');

      await expect(result).rejects.toEqual(
        expect.objectContaining({ status: 500 })
      );
    });
  });

  describe('issue', () => {
    const adapter = () => adapters.issue('my-project', 'MP-1');
    const issueQueryUrl =
      'https://api.cycrilabs.com/api/business/query/projects/my-project/issues/MP-1/attachments';
    const issueCommandUrl =
      'https://api.cycrilabs.com/api/business/command/projects/my-project/issues/MP-1/attachments';

    it('should use the query key of the issue attachments', () => {
      expect(adapter().queryKey).toEqual(
        PROJECT_ATTACHMENTS_KEYS.issue('my-project', 'MP-1')
      );
    });

    it('should list the attachments', async () => {
      const result = firstValueFrom(adapter().list());

      httpController
        .expectOne({ method: 'GET', url: issueQueryUrl })
        .flush({ data: [attachment], meta: {} });

      expect(await result).toEqual([attachment]);
    });

    it('should explain a missing issue', async () => {
      const result = firstValueFrom(adapter().upload(file));

      fail(issueCommandUrl, 404, 'POST');

      await expect(result).rejects.toEqual(
        expect.objectContaining({ message: 'Issue gone', status: 404 })
      );
    });

    it('should explain a file that is too large', async () => {
      const result = firstValueFrom(adapter().upload(file));

      fail(issueCommandUrl, 413, 'POST');

      await expect(result).rejects.toEqual(
        expect.objectContaining({ message: 'Too large', status: 413 })
      );
    });

    it('should download an attachment', async () => {
      const content = new Blob(['test']);
      const result = firstValueFrom(adapter().download(attachment));

      httpController
        .expectOne({ method: 'GET', url: `${issueQueryUrl}/a1/download` })
        .flush(content);

      expect(await result).toEqual(content);
    });

    it('should explain a missing attachment', async () => {
      const result = firstValueFrom(adapter().remove(attachment));

      fail(`${issueCommandUrl}/a1`, 404, 'DELETE');

      await expect(result).rejects.toEqual(
        expect.objectContaining({ message: 'Attachment gone' })
      );
    });
  });
});
