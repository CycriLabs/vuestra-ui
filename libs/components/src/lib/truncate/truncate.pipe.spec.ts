import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('should truncate text', () => {
    const text = 'This is a very long text and ends here.';

    expect(pipe.transform(text)).toBe('This is a very long text ...');
  });

  it('should truncate text depending on provided length', () => {
    const text = 'This is a very long text and ends here.';

    expect(pipe.transform(text, 10)).toBe('This is a ...');
  });

  it('should truncate text with custom ellipsis', () => {
    const text = 'This is a very long text and ends here.';

    expect(pipe.transform(text, 10, false, '+++')).toBe('This is a +++');
  });

  it('should truncate text, split in words', () => {
    const text = 'This is a very long text and ends here.';

    expect(pipe.transform(text, 13, false)).toBe('This is a ver...');
  });

  it('should truncate text, do not split words', () => {
    const text = 'This is a very long text and ends here.';

    expect(pipe.transform(text, 13, true)).toBe('This is a...');
  });
});
