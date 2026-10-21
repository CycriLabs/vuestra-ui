import { fileIcon, fileSize } from './attachment-file';

describe('fileIcon', () => {
  it('should return the icon for the MIME type', () => {
    expect(fileIcon('image/png')).toBe('image');
    expect(fileIcon('application/pdf')).toBe('picture_as_pdf');
    expect(fileIcon('text/plain')).toBe('attach_file');
  });
});

describe('fileSize', () => {
  it('should format the size with a fitting unit', () => {
    expect(fileSize(512)).toBe('512 B');
    expect(fileSize(2048)).toBe('2 KB');
    expect(fileSize(5 * 1024 * 1024 + 200 * 1024)).toBe('5.2 MB');
  });
});
