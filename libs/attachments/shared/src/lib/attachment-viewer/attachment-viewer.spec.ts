import { Component, input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PDFEditor } from '@eam-js/components/pdf-editor';
import { ApiError } from '@eam-js/core/http';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { Observable, of, Subject, throwError } from 'rxjs';
import { AttachmentViewer, ViewableAttachment } from './attachment-viewer';

// renders on a canvas, which jsdom does not support
@Component({ selector: 'vx-pdf-editor', template: '' })
class PDFEditorStub {
  readonly src = input.required<string>();
}

describe('AttachmentViewer', () => {
  let fixture: ComponentFixture<AttachmentViewer>;
  let element: HTMLElement;
  let revokeObjectURL: ReturnType<typeof vi.fn<(url: string) => void>>;

  const blob = new Blob(['content']);
  const createObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    revokeObjectURL = vi.fn<(url: string) => void>();
    URL.createObjectURL = vi.fn(() => 'blob:content');
    URL.revokeObjectURL = revokeObjectURL;
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
    });
    // the i18n scope requires the environment config, which is not needed here
    TestBed.overrideComponent(AttachmentViewer, { set: { providers: [] } });
    TestBed.overrideComponent(AttachmentViewer, {
      remove: { imports: [PDFEditor] },
      add: { imports: [PDFEditorStub] },
    });
  });

  afterEach(() => {
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  function create(
    mimeType: string,
    loaded: Observable<Blob> = of(blob),
    attachment: Partial<ViewableAttachment> = {}
  ) {
    fixture = TestBed.createComponent(AttachmentViewer);
    fixture.componentRef.setInput('attachment', {
      id: 'a1',
      displayName: 'Report',
      mimeType,
      ...attachment,
    });
    fixture.componentRef.setInput('loader', () => loaded);
    element = fixture.nativeElement;
  }

  async function view(...args: Parameters<typeof create>) {
    create(...args);
    await fixture.whenStable();
  }

  it('should show a PDF', async () => {
    await view('application/pdf');

    expect(element.querySelector('vx-pdf-editor')).not.toBeNull();
  });

  it('should show an image', async () => {
    await view('image/png');

    const image = element.querySelector('img');
    expect(image?.getAttribute('src')).toBe('blob:content');
    expect(image?.alt).toBe('Report');
  });

  it('should offer a download for other files', async () => {
    await view('text/plain', of(blob), { originalName: 'report.txt' });

    const link = element.querySelector('a');
    expect(link?.getAttribute('href')).toBe('blob:content');
    expect(link?.getAttribute('download')).toBe('report.txt');
    expect(element.querySelector('img, vx-pdf-editor')).toBeNull();
  });

  it('should download with the display name without an original name', async () => {
    await view('text/plain');

    expect(element.querySelector('a')?.getAttribute('download')).toBe('Report');
  });

  it('should show a skeleton while loading', () => {
    // the pending load keeps the fixture from becoming stable
    create('image/png', new Subject<Blob>());
    fixture.detectChanges();

    expect(element.querySelector('vx-skeleton')).not.toBeNull();
    expect(element.querySelector('img')).toBeNull();
  });

  it('should show an error', async () => {
    await view(
      'image/png',
      throwError(() => new ApiError('Not found', 404))
    );

    expect(element.querySelector('vx-api-error-box')).not.toBeNull();
    expect(element.querySelector('img')).toBeNull();
  });

  it('should revoke the object URL when destroyed', async () => {
    await view('image/png');

    fixture.destroy();

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:content');
  });
});
