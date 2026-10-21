import { TestBed } from '@angular/core/testing';
import { DialogRef } from '@eam-js/components/dialog';
import { DocumentsApiService } from '@eam-js/documents/data-access';
import { of } from 'rxjs';
import { UploadDocumentDialog } from './upload-document-dialog';

describe('UploadDocumentDialog', () => {
  const upload = vi.fn((data: FormData) => of(data));
  const close = vi.fn();

  async function setup() {
    upload.mockClear();
    close.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: DocumentsApiService, useValue: { upload } },
        { provide: DialogRef, useValue: { close } },
      ],
    });
    const fixture = TestBed.createComponent(UploadDocumentDialog);
    await fixture.whenStable();
    return fixture;
  }

  function uploaded() {
    const data = upload.mock.calls[0][0];
    return {
      document: data.get('document') as File,
      payload: JSON.parse(data.get('payload') as string).data,
    };
  }

  it('should upload the file with its original name', async () => {
    const fixture = await setup();
    const scan = new File(['scan'], 'scan.png', { type: 'image/png' });

    fixture.componentInstance.onFileInput([scan]);
    fixture.componentInstance.onCreate();

    const { document, payload } = uploaded();
    expect(document.name).toBe('scan.png');
    expect(payload).toEqual({
      displayName: 'scan.png',
      mimeType: 'image/png',
      originalName: 'scan.png',
    });
    expect(close).toHaveBeenCalledWith(true);
  });

  it('should not restrict the file picker to images', async () => {
    const fixture = await setup();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;

    expect(input.accept).toBe('*');
  });

  it('should upload a PDF', async () => {
    const fixture = await setup();
    const contract = new File(['%PDF'], 'contract.pdf', {
      type: 'application/pdf',
    });

    fixture.componentInstance.onFileInput([contract]);
    fixture.componentInstance.onCreate();

    expect(uploaded().payload.mimeType).toBe('application/pdf');
  });

  it('should fall back to a generic MIME type for unknown files', async () => {
    const fixture = await setup();
    const data = new File(['data'], 'export.xyz');

    fixture.componentInstance.onFileInput([data]);
    fixture.componentInstance.onCreate();

    expect(uploaded().payload.mimeType).toBe('application/octet-stream');
  });
});
