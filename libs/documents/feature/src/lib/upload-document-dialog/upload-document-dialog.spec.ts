import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { DocumentsApiService } from '@vuestra/documents/data-access';
import { of, Subject } from 'rxjs';
import { UploadDocumentDialog } from './upload-document-dialog';

const EMPTY = { data: [], meta: { totalCount: 0 } };

describe('UploadDocumentDialog', () => {
  const upload = vi.fn();
  const read = vi.fn(() => of(EMPTY));
  const close = vi.fn();

  async function setup(data: unknown) {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        {
          provide: DocumentsApiService,
          useValue: {
            upload,
            read,
            readFolders: () => of(EMPTY),
            readTags: () => of(EMPTY),
          },
        },
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    });
    const fixture = TestBed.createComponent(UploadDocumentDialog);
    await fixture.whenStable();
    return fixture;
  }

  function button(element: HTMLElement, text: string) {
    return [...element.querySelectorAll('button')].find(b =>
      b.textContent?.includes(text)
    ) as HTMLButtonElement;
  }

  it('uploads the dropped files into the folder and reports the progress', async () => {
    const events = new Subject<unknown>();
    upload.mockReturnValue(events);
    const scan = new File(['scan'], 'scan.png', { type: 'image/png' });
    const fixture = await setup({ files: [scan], folderId: 'f1' });
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('scan.png');
    button(element, 'upload.upload').click();
    events.next({ type: 'progress', loaded: 1, total: 4 });
    fixture.detectChanges();

    expect(upload).toHaveBeenCalledWith(scan, {
      metadata: {},
      data: { folderId: 'f1' },
    });
    expect(element.querySelector('vx-progress')).not.toBeNull();

    events.next({
      type: 'done',
      document: { id: '1', contentHash: null },
    });
    events.complete();
    await fixture.whenStable();

    button(element, 'upload.done').click();
    expect(close).toHaveBeenCalledWith(1);
  });

  it('warns about documents with the same content', async () => {
    upload.mockReturnValue(
      of({ type: 'done', document: { id: '2', contentHash: 'abc' } })
    );
    read.mockReturnValue(
      of({
        data: [
          { id: '1', displayName: 'Lease 2025' },
          { id: '2', displayName: 'Lease' },
        ],
        meta: { totalCount: 2 },
      })
    );
    const fixture = await setup({
      files: [new File(['%PDF'], 'lease.pdf')],
    });
    const element = fixture.nativeElement as HTMLElement;

    button(element, 'upload.upload').click();
    await fixture.whenStable();
    await new Promise(resolve => setTimeout(resolve));
    fixture.detectChanges();

    expect(read).toHaveBeenCalledWith({ contentHash: 'abc', $top: 20 });
    expect(element.querySelector('[role="status"]')?.textContent).toContain(
      'upload.duplicate'
    );
  });

  it('rejects files above the size limit without uploading them', async () => {
    const large = new File(['x'], 'large.iso');
    Object.defineProperty(large, 'size', { value: 200 * 1024 * 1024 });
    const fixture = await setup({ files: [large] });
    const element = fixture.nativeElement as HTMLElement;

    button(element, 'upload.upload').click();
    await fixture.whenStable();

    expect(upload).not.toHaveBeenCalled();
    expect(element.textContent).toContain('upload.too-large');
  });

  it('closes with nothing uploaded when cancelled', async () => {
    const fixture = await setup(null);

    button(fixture.nativeElement, 'upload.cancel').click();

    expect(close).toHaveBeenCalledWith(0);
  });
});
