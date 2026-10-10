import {
  htmlToMarkdown,
  markdownToHtml,
  normalizeQuillHtml,
} from './html-convert';

describe('normalizeQuillHtml', () => {
  it('should turn Quill lists into regular lists', () => {
    const html =
      '<ol><li data-list="bullet">a</li><li data-list="bullet">b</li>' +
      '<li data-list="ordered">c</li><li data-list="checked">d</li></ol>';
    expect(normalizeQuillHtml(html)).toBe(
      '<ul><li>a</li><li>b</li></ul><ol><li>c</li></ol>' +
        '<ul class="checklist"><li data-checked="true">d</li></ul>'
    );
  });
});

describe('htmlToMarkdown', () => {
  it('should convert headings, emphasis and links', () => {
    expect(
      htmlToMarkdown(
        '<h1>Title</h1><p><strong>bold</strong> and <em>it</em> <a href="https://x.dev">x</a></p>'
      )
    ).toBe('# Title\n\n**bold** and *it* [x](https://x.dev)');
  });

  it('should convert lists and checklists', () => {
    expect(
      htmlToMarkdown(
        '<ol><li data-list="bullet">a</li><li data-list="checked">done</li><li data-list="unchecked">todo</li></ol>'
      )
    ).toBe('- a\n\n- [x] done\n- [ ] todo');
  });

  it('should keep note links', () => {
    expect(
      htmlToMarkdown(
        '<p><a class="note-link" data-note-link="n1" href="notes/n/n1">Other</a></p>'
      )
    ).toBe('[Other](note://n1)');
  });

  it('should convert quotes and code', () => {
    expect(
      htmlToMarkdown('<blockquote>wise</blockquote><pre>let a;</pre>')
    ).toBe('> wise\n\n```\nlet a;\n```');
  });

  it('should escape markdown characters in text', () => {
    expect(htmlToMarkdown('<p>a*b_c</p>')).toBe('a\\*b\\_c');
  });
});

describe('markdownToHtml', () => {
  it('should convert common markdown into Quill HTML', () => {
    expect(markdownToHtml('# Hi\n- a\n- b\n- [x] c\n\n**x** <y>')).toBe(
      '<h1>Hi</h1><ol><li data-list="bullet">a</li><li data-list="bullet">b</li>' +
        '<li data-list="checked">c</li></ol><p><br></p><p><strong>x</strong> &lt;y&gt;</p>'
    );
  });
});
