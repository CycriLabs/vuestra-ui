import { TestBed } from '@angular/core/testing';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import { pdfWorkerSrc } from '../pdf-worker/pdf-worker-src';
import { VpPdfEditor } from './pdf-editor';

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: {},
  version: '1.2.3',
  getDocument: vi.fn(() => ({ promise: new Promise(() => undefined) })),
}));

describe('VpPdfEditor', () => {
  it('should load the PDF from the given URL', async () => {
    const fixture = TestBed.createComponent(VpPdfEditor);
    fixture.componentRef.setInput('src', 'blob:report');
    await fixture.whenStable();

    expect(getDocument).toHaveBeenCalledWith({ url: 'blob:report' });
    expect(GlobalWorkerOptions.workerSrc).toBe(pdfWorkerSrc());
  });
});
