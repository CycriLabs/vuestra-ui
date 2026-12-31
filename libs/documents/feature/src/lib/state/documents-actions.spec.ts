import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AttachmentStatus } from '@vuestra/attachments/api';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { DocumentDto, DocumentVersionDto } from '@vuestra/documents/api';
import {
  DocumentsApiService,
  DocumentsRepository,
} from '@vuestra/documents/data-access';
import { of, throwError } from 'rxjs';
import { DocumentsActions } from './documents-actions';

function document(id: string, status: AttachmentStatus, tags: string[] = []) {
  return { id, status, tags, folderId: null } as unknown as DocumentDto;
}

describe('DocumentsActions', () => {
  const update = vi.fn((id: string) => of({ id }));
  const remove = vi.fn(() => of(undefined));
  const download = vi.fn(() => of(new Blob(['pdf'])));
  const restoreVersion = vi.fn(() => of({ id: '1', version: 4 }));
  const toast = { success: vi.fn(), warning: vi.fn(), error: vi.fn() };
  const dialogResult = vi.fn();
  const confirm = vi.fn(() => of(true));

  let actions: DocumentsActions;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        DocumentsActions,
        DocumentsRepository,
        provideHttpTesting(),
        provideRouter([]),
        {
          provide: DocumentsApiService,
          useValue: { update, delete: remove, download, restoreVersion },
        },
        { provide: ToastService, useValue: toast },
        {
          provide: Dialog,
          useValue: { open: () => ({ closed: of(dialogResult()) }) },
        },
        { provide: ConfirmationService, useValue: { open: confirm } },
      ],
    });
    actions = TestBed.inject(DocumentsActions);
  });

  it('publishes only the documents whose status allows it', async () => {
    const done = await actions.setStatus(
      [
        document('1', AttachmentStatus.DRAFT),
        document('2', AttachmentStatus.ARCHIVED),
        document('3', AttachmentStatus.PUBLISHED),
      ],
      AttachmentStatus.PUBLISHED
    );

    expect(done).toBe(true);
    expect(update.mock.calls.map(([id]) => id)).toEqual(['1', '2']);
    expect(toast.success).toHaveBeenCalledWith({
      message: 'documents.notifications.status-published',
      params: { count: 2 },
    });
    expect(toast.warning).toHaveBeenCalledWith({
      message: 'documents.notifications.skipped',
      params: { count: 1 },
    });
  });

  it('adds the chosen tags to the existing ones', async () => {
    dialogResult.mockReturnValue(['tax', 'new']);

    await actions.addTags([document('1', AttachmentStatus.DRAFT, ['tax'])]);

    expect(update).toHaveBeenCalledWith('1', {
      metadata: {},
      data: { tags: ['tax', 'new'] },
    });
  });

  it('moves documents to the top level', async () => {
    dialogResult.mockReturnValue({ folderId: null });

    await actions.move([document('1', AttachmentStatus.DRAFT)]);

    expect(update).toHaveBeenCalledWith('1', {
      metadata: {},
      data: { clearFolder: true },
    });
  });

  it('does nothing if the folder dialog is cancelled', async () => {
    dialogResult.mockReturnValue(undefined);

    expect(await actions.move([document('1', AttachmentStatus.DRAFT)])).toBe(
      false
    );
    expect(update).not.toHaveBeenCalled();
  });

  it('moves documents to the trash after a confirmation', async () => {
    expect(
      await actions.delete([
        document('1', AttachmentStatus.DRAFT),
        document('2', AttachmentStatus.PUBLISHED),
      ])
    ).toBe(true);

    expect(remove).toHaveBeenCalledTimes(2);
    expect(toast.success).toHaveBeenCalledWith({
      message: 'documents.notifications.deleted',
      params: { count: 2 },
    });
  });

  it('saves the metadata of a document', async () => {
    const saved = await actions.edit(document('1', AttachmentStatus.DRAFT), {
      displayName: 'Lease',
    });

    expect(saved).toEqual({ id: '1' });
    expect(update).toHaveBeenCalledWith('1', {
      metadata: {},
      data: { displayName: 'Lease' },
    });
    expect(toast.success).toHaveBeenCalledWith({
      message: 'documents.notifications.saved',
    });
  });

  describe('restoring a version', () => {
    const current = document('1', AttachmentStatus.PUBLISHED);
    const version = { version: 1 } as DocumentVersionDto;

    it('restores the version after a confirmation', async () => {
      const result = await actions.restoreVersion(current, version);

      expect(confirm).toHaveBeenCalledWith({
        title: 'documents.details.versions.restore-title',
        message: 'documents.details.versions.restore-message',
        params: { version: 1 },
      });
      expect(restoreVersion).toHaveBeenCalledWith('1', 1);
      expect(result).toEqual({ id: '1', version: 4 });
      expect(toast.success).toHaveBeenCalledWith({
        message: 'documents.notifications.version-restored',
        params: { version: 1, current: 4 },
      });
    });

    it('sends nothing if the confirmation is cancelled', async () => {
      confirm.mockReturnValueOnce(of(false));

      expect(await actions.restoreVersion(current, version)).toBeUndefined();
      expect(restoreVersion).not.toHaveBeenCalled();
      expect(toast.success).not.toHaveBeenCalled();
    });

    it('shows the error of the backend', async () => {
      restoreVersion.mockReturnValueOnce(throwError(() => new Error('gone')));

      expect(await actions.restoreVersion(current, version)).toBeUndefined();
      expect(toast.success).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledWith({
        title: 'documents.notifications.version-restore-failed',
        message: 'Error: gone',
      });
    });
  });

  it('reports a failed download', () => {
    download.mockReturnValue(throwError(() => new Error('gone')));

    actions.download(document('1', AttachmentStatus.DRAFT));

    expect(toast.error).toHaveBeenCalledWith({
      title: 'documents.notifications.download-failed',
      message: 'Error: gone',
    });
  });
});
