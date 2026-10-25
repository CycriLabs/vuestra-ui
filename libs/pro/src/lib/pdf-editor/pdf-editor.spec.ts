import { TestBed } from '@angular/core/testing';
import { getDocument } from 'pdfjs-dist';
import { VpPdfEditor } from './pdf-editor';

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: {},
  getDocument: vi.fn(() => ({ promise: new Promise(() => undefined) })),
}));

describe('VpPdfEditor', () => {
  it('should load the PDF from the given URL', async () => {
    const fixture = TestBed.createComponent(VpPdfEditor);
    fixture.componentRef.setInput('src', 'blob:report');
    await fixture.whenStable();

    expect(getDocument).toHaveBeenCalledWith({ url: 'blob:report' });
  });
});
