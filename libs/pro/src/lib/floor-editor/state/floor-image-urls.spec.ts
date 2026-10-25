import { TestBed } from '@angular/core/testing';
import { FloorImageUrls } from './floor-image-urls';

describe('FloorImageUrls', () => {
  let images: FloorImageUrls;
  let revoke: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    revoke = vi.fn();
    URL.revokeObjectURL = revoke;
    TestBed.configureTestingModule({ providers: [FloorImageUrls] });
    images = TestBed.inject(FloorImageUrls);
  });

  it('draws references as URLs without a resolver', () => {
    images.request(['https://example.com/plan.png']);
    expect(images.url('https://example.com/plan.png')).toBe(
      'https://example.com/plan.png'
    );
    expect(images.url(undefined)).toBeUndefined();
  });

  it('resolves each reference once', async () => {
    const resolver = vi.fn((ref: string) => Promise.resolve(`blob:${ref}`));
    images.setResolver(resolver);

    images.request(['attachment:1', 'attachment:1']);
    expect(images.url('attachment:1')).toBeUndefined();
    await Promise.resolve();

    expect(images.url('attachment:1')).toBe('blob:attachment:1');
    images.request(['attachment:1']);
    expect(resolver).toHaveBeenCalledTimes(1);
  });

  it('draws nothing for references that could not be resolved', async () => {
    images.setResolver(() => Promise.reject(new Error('403')));
    images.request(['attachment:1']);
    await Promise.resolve();
    await Promise.resolve();
    expect(images.url('attachment:1')).toBeUndefined();
  });

  it('revokes the URLs of a replaced resolver', async () => {
    images.setResolver(ref => Promise.resolve(`blob:${ref}`));
    images.request(['attachment:1']);
    await Promise.resolve();

    images.setResolver(ref => Promise.resolve(`blob:new-${ref}`));

    expect(revoke).toHaveBeenCalledWith('blob:attachment:1');
    expect(images.url('attachment:1')).toBeUndefined();
  });

  it('revokes object URLs on destroy', async () => {
    images.setResolver(ref =>
      Promise.resolve(ref === 'a' ? 'blob:a' : 'https://example.com/b')
    );
    images.request(['a', 'b']);
    await Promise.resolve();

    TestBed.resetTestingModule();

    expect(revoke).toHaveBeenCalledWith('blob:a');
    expect(revoke).not.toHaveBeenCalledWith('https://example.com/b');
  });
});
