import { supportsPdf } from './pdf-browser-support';
import { stubPdfFeatures } from './pdf-browser-support.testing';

describe('supportsPdf', () => {
  let restore: () => void;

  afterEach(() => restore());

  it('should accept a browser with all features', () => {
    restore = stubPdfFeatures();

    expect(supportsPdf()).toBe(true);
  });

  it('should reject a browser without Map.prototype.getOrInsertComputed', () => {
    restore = stubPdfFeatures({ getOrInsertComputed: false });

    expect(supportsPdf()).toBe(false);
  });

  it('should reject a browser without Math.sumPrecise', () => {
    restore = stubPdfFeatures({ sumPrecise: false });

    expect(supportsPdf()).toBe(false);
  });
});
