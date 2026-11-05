import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpTesting, settleQueries } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { PersonAvatarLazy } from '@vuestra/persons/shared';
import { defer, of, throwError } from 'rxjs';
import {
  AttachmentList,
  AttachmentListItem,
} from '../attachment-list/attachment-list';
import { AttachmentViewerDialog } from '../attachment-viewer/attachment-viewer-dialog';
import { UploadAttachmentsDialog } from '../upload-attachments-dialog/upload-attachments-dialog';
import { AttachmentsAdapter, EntityAttachments } from './entity-attachments';

@Component({ selector: 'person-avatar-lazy', template: '' })
class PersonAvatarStub {
  readonly personId = input.required<string>();
}

function attachment(id: string): AttachmentListItem {
  return {
    id,
    displayName: `File ${id}`,
    originalName: `file-${id}.txt`,
    mimeType: 'text/plain',
    size: 2048,
    creator: 'user',
    created: '2026-10-21T12:00:00',
  };
}

/** Keeps the attachments in memory, like the mock adapters of the features. */
class FakeAdapter implements AttachmentsAdapter {
  readonly queryKey = ['attachments', 'test'];
  attachments = [attachment('1')];
  failUpload = false;

  readonly list = vi.fn(() => defer(() => of([...this.attachments])));
  readonly upload = vi.fn((file: File, displayName?: string) =>
    defer(() => {
      if (this.failUpload) {
        return throwError(() => new Error('Too large'));
      }
      const id = String(this.attachments.length + 1);
      this.attachments.push({
        ...attachment(id),
        displayName: displayName ?? file.name,
      });
      return of(undefined);
    })
  );
  readonly download = vi.fn(() => of(new Blob(['content'])));
  readonly remove = vi.fn((removed: AttachmentListItem) =>
    defer(() => {
      this.attachments = this.attachments.filter(a => a.id !== removed.id);
      return of(undefined);
    })
  );
}

describe('EntityAttachments', () => {
  let fixture: ComponentFixture<EntityAttachments>;
  let adapter: FakeAdapter;
  let openDialog: ReturnType<typeof vi.fn>;
  let confirm: ReturnType<typeof vi.fn>;
  let toast: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
  };

  const report = new File(['report'], 'report.pdf', {
    type: 'application/pdf',
  });
  const notes = new File(['notes'], 'notes.txt', { type: 'text/plain' });

  beforeEach(async () => {
    adapter = new FakeAdapter();
    openDialog = vi.fn(() => ({ closed: of(null) }));
    confirm = vi.fn(() => of(true));
    toast = { success: vi.fn(), error: vi.fn() };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: Dialog, useValue: { open: openDialog } },
        { provide: ConfirmationService, useValue: { open: confirm } },
        { provide: ToastService, useValue: toast },
      ],
    });
    // the i18n scope requires the environment config, which is not needed here
    TestBed.overrideComponent(EntityAttachments, { set: { providers: [] } });
    TestBed.overrideComponent(AttachmentList, { set: { providers: [] } });
    // the avatar loads the person, which is not needed here
    TestBed.overrideComponent(AttachmentList, {
      remove: { imports: [PersonAvatarLazy] },
      add: { imports: [PersonAvatarStub] },
    });

    fixture = TestBed.createComponent(EntityAttachments);
    fixture.componentRef.setInput('adapter', adapter);
    await loaded();
  });

  /** Waits until the query has fetched the attachments and re-renders. */
  async function loaded() {
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(query('vx-skeleton')).toHaveLength(0);
    });
  }

  /** Waits for TanStack Query to process all changes and re-renders. */
  async function settle() {
    await fixture.whenStable();
    await settleQueries();
    await fixture.whenStable();
  }

  function query<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  function rowButtons(row: number): HTMLButtonElement[] {
    return Array.from(query('li')[row].querySelectorAll('button'));
  }

  function names(): string[] {
    return query('li .truncate').map(name => name.textContent?.trim() ?? '');
  }

  /** Waits until the list shows the given attachments, e.g. after a refresh. */
  async function expectNames(expected: string[]) {
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(names()).toEqual(expected);
    });
  }

  it('should list the attachments of the adapter', () => {
    expect(names()).toEqual(['File 1']);
  });

  it('should upload all selected files and refresh the list', async () => {
    openDialog.mockReturnValue({ closed: of({ files: [report, notes] }) });

    query<HTMLButtonElement>('button')[0].click();
    await settle();

    expect(openDialog).toHaveBeenCalledWith(
      UploadAttachmentsDialog,
      expect.anything()
    );
    expect(adapter.upload).toHaveBeenCalledWith(report, undefined);
    expect(adapter.upload).toHaveBeenCalledWith(notes, undefined);
    expect(toast.success).toHaveBeenCalledWith({
      message: 'attachments.notify.uploaded',
    });
    await expectNames(['File 1', 'report.pdf', 'notes.txt']);
  });

  it('should upload a single file with its display name', async () => {
    openDialog.mockReturnValue({
      closed: of({ files: [report], displayName: 'Report' }),
    });

    query<HTMLButtonElement>('button')[0].click();
    await settle();

    expect(adapter.upload).toHaveBeenCalledWith(report, 'Report');
    await expectNames(['File 1', 'Report']);
  });

  it('should not upload when the dialog is cancelled', async () => {
    query<HTMLButtonElement>('button')[0].click();
    await settle();

    expect(adapter.upload).not.toHaveBeenCalled();
  });

  it('should report a failed upload', async () => {
    adapter.failUpload = true;
    openDialog.mockReturnValue({ closed: of({ files: [report] }) });

    query<HTMLButtonElement>('button')[0].click();
    await settle();

    expect(toast.error).toHaveBeenCalledWith({
      title: 'attachments.notify.upload-failed',
      message: 'Too large',
    });
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('should open an attachment in the viewer', async () => {
    rowButtons(0)[0].click();

    expect(openDialog).toHaveBeenCalledWith(
      AttachmentViewerDialog,
      expect.objectContaining({
        data: { attachment: adapter.attachments[0], loader: adapter.download },
      })
    );
  });

  it('should save a downloaded attachment with its original name', () => {
    const createObjectURL = URL.createObjectURL;
    const revokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = () => 'blob:content';
    URL.revokeObjectURL = vi.fn();
    const click = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(function (this: HTMLAnchorElement) {
        expect(this.download).toBe('file-1.txt');
        expect(this.getAttribute('href')).toBe('blob:content');
      });

    rowButtons(0)[1].click();

    expect(adapter.download).toHaveBeenCalledWith(adapter.attachments[0]);
    expect(click).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:content');

    click.mockRestore();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  it('should report a failed download', () => {
    adapter.download.mockReturnValue(throwError(() => new Error('Not found')));

    rowButtons(0)[1].click();

    expect(toast.error).toHaveBeenCalledWith({
      title: 'attachments.notify.download-failed',
      message: 'Not found',
    });
  });

  it('should remove an attachment after confirmation', async () => {
    rowButtons(0)[2].click();
    await settle();

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ params: { name: 'File 1' } })
    );
    expect(adapter.remove).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith({
      message: 'attachments.notify.removed',
    });
    await expectNames([]);
    expect(query('vx-empty-state')).toHaveLength(1);
  });

  it('should keep an attachment when the removal is not confirmed', async () => {
    confirm.mockReturnValue(of(false));

    rowButtons(0)[2].click();
    await settle();

    expect(adapter.remove).not.toHaveBeenCalled();
    expect(names()).toEqual(['File 1']);
  });

  it('should show an error when listing fails', async () => {
    adapter.list.mockReturnValue(throwError(() => new Error('Offline')));
    fixture.componentRef.setInput('adapter', {
      ...adapter,
      queryKey: ['attachments', 'failing'],
    });
    await loaded();

    expect(query('vx-api-error-box')).toHaveLength(1);
  });
});
