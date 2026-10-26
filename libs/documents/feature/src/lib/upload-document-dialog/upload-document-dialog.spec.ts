import { TestBed } from '@angular/core/testing';
import { DialogRef } from '@eam-js/components/dialog';
import { DocumentsRepository } from '@eam-js/documents/data-access';
import { of } from 'rxjs';
import { UploadDocumentDialog } from './upload-document-dialog';

describe('UploadDocumentDialog', () => {
  const upload = vi.fn(() =>
    of(
      { type: 'progress', loaded: 1, total: 2 },
      { type: 'done', document: { id: '1' } }
    )
  );
  const close = vi.fn();

  async function setup() {
    upload.mockClear();
    close.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: DocumentsRepository, useValue: { upload } },
        { provide: DialogRef, useValue: { close } },
      ],
    });
    const fixture = TestBed.createComponent(UploadDocumentDialog);
    await fixture.whenStable();
    return fixture;
  }

  it('should upload the file with its name as display name', async () => {
    const fixture = await setup();
    const scan = new File(['scan'], 'scan.png', { type: 'image/png' });

    fixture.componentInstance.onFileInput([scan]);
    fixture.componentInstance.onCreate();

    expect(upload).toHaveBeenCalledWith(scan, { displayName: 'scan.png' });
    expect(close).toHaveBeenCalledWith(true);
  });

  it('should not restrict the file picker to images', async () => {
    const fixture = await setup();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    expect(input.accept).toBe('*');
  });
});
