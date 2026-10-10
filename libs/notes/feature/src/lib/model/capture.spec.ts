import { captureToNote, linkify, textToHtml } from './capture';

describe('captureToNote', () => {
  it('should use a short first line as title', () => {
    expect(captureToNote('Groceries\nmilk\neggs #home')).toEqual({
      name: 'Groceries',
      html: '<p>milk</p><p>eggs #home</p>',
      tags: ['home'],
    });
  });

  it('should keep single lines as content and title', () => {
    const note = captureToNote('Call Anna about the #thesis draft');
    expect(note.name).toBe('Call Anna about the draft');
    expect(note.html).toBe('<p>Call Anna about the #thesis draft</p>');
    expect(note.tags).toEqual(['thesis']);
  });

  it('should keep a title that only consists of tags', () => {
    expect(captureToNote('#idea').name).toBe('#idea');
  });

  it('should shorten long single lines', () => {
    const note = captureToNote('word '.repeat(40));
    expect(note.name.length).toBeLessThanOrEqual(81);
    expect(note.name.endsWith('…')).toBe(true);
  });

  it('should name links after their host', () => {
    expect(captureToNote('https://www.example.org/article?id=1').name).toBe(
      'example.org'
    );
  });
});

describe('linkify', () => {
  it('should escape text and link URLs', () => {
    expect(linkify('<b> see https://a.dev/x.')).toBe(
      '&lt;b&gt; see <a href="https://a.dev/x" rel="noopener noreferrer" target="_blank">https://a.dev/x</a>.'
    );
  });
});

describe('textToHtml', () => {
  it('should keep empty lines', () => {
    expect(textToHtml('a\n\nb')).toBe('<p>a</p><p><br></p><p>b</p>');
  });
});
