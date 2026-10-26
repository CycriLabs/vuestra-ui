import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FileUpload } from '@eam-js/components/file-upload';
import { DIALOG_DATA, DialogRef } from '@eam-js/components/dialog';
import { provideHttpTesting } from '@eam-js/core/http/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { DocumentsApiService } from '@eam-js/documents/data-access';
import { of } from 'rxjs';
import { UploadVersionDialog } from './upload-version-dialog';

describe('UploadVersionDialog', () => {
  const uploadVersion = vi.fn();
  const close = vi.fn();

  async function setup() {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        provideHttpTesting(),
        { provide: DocumentsApiService, useValue: { uploadVersion } },
        { provide: DialogRef, useValue: { close } },
        {
          provide: DIALOG_DATA,
          useValue: {
            document: { id: '1', displayName: 'Lease', version: 1, size: 10 },
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(UploadVersionDialog);
    await fixture.whenStable();
    return fixture;
  }

  it('uploads the chosen file and closes with the new version', async () => {
    uploadVersion.mockReturnValue(
      of(
        { type: 'progress', loaded: 5, total: 10 },
        { type: 'done', document: { id: '1', version: 2 } }
      )
    );
    const fixture = await setup();
    const file = new File(['v2'], 'lease-v2.pdf');
    fixture.debugElement
      .query(By.directive(FileUpload))
      .componentInstance.filesChanged.emit([file]);
    await fixture.whenStable();

    const upload = [...fixture.nativeElement.querySelectorAll('button')].find(
      (b: HTMLButtonElement) => b.textContent?.includes('upload-version.upload')
    ) as HTMLButtonElement;
    upload.click();
    await fixture.whenStable();

    expect(uploadVersion).toHaveBeenCalledWith('1', file);
    expect(close).toHaveBeenCalledWith({ id: '1', version: 2 });
  });
});
