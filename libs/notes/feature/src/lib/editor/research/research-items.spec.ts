import { parseSourceInput } from './research-items';

describe('parseSourceInput', () => {
  it('should turn URLs into links', () => {
    expect(
      parseSourceInput('https://www.example.org/papers/attention/')
    ).toMatchObject({
      kind: 'link',
      url: 'https://www.example.org/papers/attention/',
      title: 'example.org/papers/attention',
    });
  });

  it('should keep text after a URL as quote of that source', () => {
    expect(
      parseSourceInput('https://a.dev/x\nThe key finding is…')
    ).toMatchObject({
      kind: 'quote',
      url: 'https://a.dev/x',
      text: 'The key finding is…',
    });
  });

  it('should treat quoted or long text as quote', () => {
    expect(
      parseSourceInput('"Simplicity is prerequisite for reliability"')
    ).toMatchObject({
      kind: 'quote',
      text: 'Simplicity is prerequisite for reliability',
    });
  });

  it('should treat short text as note', () => {
    expect(parseSourceInput('Check chapter 3')).toMatchObject({
      kind: 'note',
      title: 'Check chapter 3',
    });
  });

  it('should ignore empty input', () => {
    expect(parseSourceInput('   ')).toBeNull();
  });
});
