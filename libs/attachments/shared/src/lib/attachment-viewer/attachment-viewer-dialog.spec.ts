import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@vuestra/components/dialog';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { of } from 'rxjs';
import { AttachmentViewer } from './attachment-viewer';
import {
  AttachmentViewerDialog,
  AttachmentViewerDialogData,
} from './attachment-viewer-dialog';

describe('AttachmentViewerDialog', () => {
  it('should show the attachment and close', async () => {
    const close = vi.fn();
    const loader = vi.fn(() => of(new Blob(['content'])));
    const data: AttachmentViewerDialogData = {
      attachment: { id: 'a1', displayName: 'Notes', mimeType: 'text/plain' },
      loader,
    };
    const createObjectURL = URL.createObjectURL;
    URL.createObjectURL = () => 'blob:content';
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
      providers: [
        { provide: DialogRef, useValue: { close } },
        { provide: DIALOG_DATA, useValue: data },
      ],
    });
    // the i18n scope requires the environment config, which is not needed here
    TestBed.overrideComponent(AttachmentViewerDialog, {
      set: { providers: [] },
    });
    TestBed.overrideComponent(AttachmentViewer, { set: { providers: [] } });

    const fixture = TestBed.createComponent(AttachmentViewerDialog);
    const element: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();

    expect(element.textContent).toContain('Notes');
    expect(loader).toHaveBeenCalledWith(data.attachment);

    element
      .querySelector<HTMLButtonElement>('button[variant=outline]')
      ?.click();
    expect(close).toHaveBeenCalled();

    URL.createObjectURL = createObjectURL;
  });
});
