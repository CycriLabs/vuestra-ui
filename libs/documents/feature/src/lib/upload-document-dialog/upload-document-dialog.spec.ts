import { TestBed } from '@angular/core/testing';
import { DialogRef } from '@eam-js/components/dialog';
import { DocumentsApiService } from '@eam-js/documents/data-access';
import { of } from 'rxjs';
import { UploadDocumentDialog } from './upload-document-dialog';

describe('UploadDocumentDialog', () => {
  it('should upload the file with its original name', async () => {
    const upload = vi.fn((data: FormData) => of(data));
    const close = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        { provide: DocumentsApiService, useValue: { upload } },
        { provide: DialogRef, useValue: { close } },
      ],
    });
    const fixture = TestBed.createComponent(UploadDocumentDialog);
    await fixture.whenStable();
    const scan = new File(['scan'], 'scan.png', { type: 'image/png' });

    fixture.componentInstance.onFileInput([scan]);
    fixture.componentInstance.onCreate();

    const data = upload.mock.calls[0][0];
    expect((data.get('document') as File).name).toBe('scan.png');
    expect(JSON.parse(data.get('payload') as string).data).toEqual({
      displayName: 'scan.png',
      mimeType: 'image/png',
      originalName: 'scan.png',
    });
    expect(close).toHaveBeenCalledWith(true);
  });
});
