import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { ToastService } from '@vuestra/components/toast';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { defer, of, Subject, throwError } from 'rxjs';
import {
  AttachmentList,
  AttachmentListItem,
} from '../attachment-list/attachment-list';
import { AttachmentViewerDialog } from '../attachment-viewer/attachment-viewer-dialog';
import { UploadAttachmentsDialog } from '../upload-attachments-dialog/upload-attachments-dialog';
import { AttachmentsAdapter, EntityAttachments } from './entity-attachments';

/** A card header with the add button, which comes before the list. */
@Component({
  imports: [EntityAttachments],
  template: `
    <button
      type="button"
      [disabled]="attachments.uploading()"
      (click)="attachments.add()"
    >
      Add
    </button>
    <entity-attachments
      #attachments="entityAttachments"
      [adapter]="adapter()"
      [addButton]="false"
    />
  `,
})
class HeaderButtonHost {
  readonly adapter = input.required<AttachmentsAdapter>();
}

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;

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

    fixture = TestBed.createComponent(EntityAttachments);
    fixture.componentRef.setInput('adapter', adapter);
    await settleFixture(fixture);
  });

  function query<T extends Element = HTMLElement>(selector: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(selector));
  }

  /** Chooses an action in the ⋯ menu of a row. */
  async function action(row: number, value: string) {
    query<HTMLButtonElement>('li button[aria-haspopup]')[row].click();
    await fixture.whenStable();
    document
      .querySelector<HTMLElement>(`[vxmenuitem][value="${value}"]`)
      ?.click();
  }

  function names(): string[] {
    return query('li button[title]').map(
      name => name.textContent?.trim() ?? ''
    );
  }

  it('should list the attachments of the adapter', () => {
    expect(names()).toEqual(['File 1']);
  });

  it('should upload all selected files and refresh the list', async () => {
    openDialog.mockReturnValue({ closed: of({ files: [report, notes] }) });

    query<HTMLButtonElement>('button')[0].click();
    await settleFixture(fixture);

    expect(openDialog).toHaveBeenCalledWith(
      UploadAttachmentsDialog,
      expect.anything()
    );
    expect(adapter.upload).toHaveBeenCalledWith(report, undefined);
    expect(adapter.upload).toHaveBeenCalledWith(notes, undefined);
    expect(toast.success).toHaveBeenCalledWith({
      message: 'attachments.notify.uploaded',
    });
    expect(names()).toEqual(['File 1', 'report.pdf', 'notes.txt']);
  });

  it('should upload a single file with its display name', async () => {
    openDialog.mockReturnValue({
      closed: of({ files: [report], displayName: 'Report' }),
    });

    query<HTMLButtonElement>('button')[0].click();
    await settleFixture(fixture);

    expect(adapter.upload).toHaveBeenCalledWith(report, 'Report');
    expect(names()).toEqual(['File 1', 'Report']);
  });

  it('should show the files while they are uploaded', async () => {
    const response = new Subject<undefined>();
    adapter.upload.mockReturnValue(response);
    openDialog.mockReturnValue({ closed: of({ files: [report] }) });

    query<HTMLButtonElement>('button')[0].click();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(query('li[role="status"]')).toHaveLength(1);
    });
    expect(query('li[role="status"]')[0].textContent).toContain('report.pdf');

    response.next(undefined);
    response.complete();
    await settleFixture(fixture);

    expect(query('li[role="status"]')).toHaveLength(0);
  });

  it('should not upload when the dialog is cancelled', async () => {
    query<HTMLButtonElement>('button')[0].click();
    await settleFixture(fixture);

    expect(adapter.upload).not.toHaveBeenCalled();
  });

  it('should report a failed upload', async () => {
    adapter.failUpload = true;
    openDialog.mockReturnValue({ closed: of({ files: [report] }) });

    query<HTMLButtonElement>('button')[0].click();
    await settleFixture(fixture);

    expect(toast.error).toHaveBeenCalledWith({
      title: 'attachments.notify.upload-failed',
      message: 'Too large',
    });
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('should open an attachment in the viewer', async () => {
    await action(0, 'open');

    expect(openDialog).toHaveBeenCalledWith(
      AttachmentViewerDialog,
      expect.objectContaining({
        data: { attachment: adapter.attachments[0], loader: adapter.download },
      })
    );
  });

  it('should save a downloaded attachment with its original name', async () => {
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

    await action(0, 'download');

    expect(adapter.download).toHaveBeenCalledWith(adapter.attachments[0]);
    expect(click).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:content');

    click.mockRestore();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  });

  it('should report a failed download', async () => {
    adapter.download.mockReturnValue(throwError(() => new Error('Not found')));

    await action(0, 'download');

    expect(toast.error).toHaveBeenCalledWith({
      title: 'attachments.notify.download-failed',
      message: 'Not found',
    });
  });

  it('should remove an attachment after confirmation', async () => {
    await action(0, 'remove');
    await settleFixture(fixture);

    expect(confirm).toHaveBeenCalledWith(
      expect.objectContaining({ params: { name: 'File 1' } })
    );
    expect(adapter.remove).toHaveBeenCalled();
    expect(toast.success).toHaveBeenCalledWith({
      message: 'attachments.notify.removed',
    });
    expect(names()).toEqual([]);
    expect(query('vx-empty-state')).toHaveLength(1);
  });

  it('should keep an attachment when the removal is not confirmed', async () => {
    confirm.mockReturnValue(of(false));

    await action(0, 'remove');
    await settleFixture(fixture);

    expect(adapter.remove).not.toHaveBeenCalled();
    expect(names()).toEqual(['File 1']);
  });

  it('should show an error when listing fails', async () => {
    adapter.list.mockReturnValue(throwError(() => new Error('Offline')));
    fixture.componentRef.setInput('adapter', {
      ...adapter,
      queryKey: ['attachments', 'failing'],
    });
    await settleFixture(fixture);

    expect(query('vx-api-error-box')).toHaveLength(1);
  });

  it('should leave the add button to the parent', async () => {
    fixture.componentRef.setInput('addButton', false);
    await settleFixture(fixture);

    expect(query('button').map(button => button.textContent?.trim())).toEqual([
      'File 1',
      'more_horiz',
    ]);
  });

  it('should add from a button of the parent before the list', async () => {
    openDialog.mockReturnValue({ closed: of({ files: [report] }) });
    const host = TestBed.createComponent(HeaderButtonHost);
    host.componentRef.setInput('adapter', adapter);
    await settleFixture(host);

    host.nativeElement.querySelector('button').click();
    await settleFixture(host);

    expect(adapter.upload).toHaveBeenCalledWith(report, undefined);
  });
});
