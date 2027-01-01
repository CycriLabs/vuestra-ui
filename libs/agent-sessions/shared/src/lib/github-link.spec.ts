import { parseGitHubLink } from './github-link';

describe('parseGitHubLink', () => {
  it('should read issues and pull requests in any spelling', () => {
    expect(
      parseGitHubLink(' github.com/Acme/web.shop/pull/7/files?w=1#top ')
    ).toEqual({
      type: 'GITHUB_PULL_REQUEST',
      url: 'https://github.com/Acme/web.shop/pull/7',
      label: 'Acme/web.shop#7',
      shortLabel: 'web.shop#7',
    });
    expect(
      parseGitHubLink('http://www.github.com/acme/shop/issues/12')
    ).toMatchObject({ type: 'GITHUB_ISSUE', label: 'acme/shop#12' });
  });

  it('should ignore everything else', () => {
    for (const text of [
      null,
      '',
      'WEB-12',
      'https://github.com/acme/shop',
      'https://example.com/acme/shop/pull/7',
      'https://github.com/acme/shop/pull/7x',
    ]) {
      expect(parseGitHubLink(text)).toBeNull();
    }
  });
});
