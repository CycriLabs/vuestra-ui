import { sessionDuration } from './duration';
import { parseGitHubLink } from './github-link';
import { SessionFilters, toSessionsRequest } from './sessions-request';

describe('sessionDuration', () => {
  const duration = (endTime: string | null) =>
    sessionDuration({ startTime: '2026-11-02T09:00:00Z', endTime });

  it('should show the two largest units', () => {
    expect(duration('2026-11-02T11:30:20Z')).toBe('2 h 30 min');
    expect(duration('2026-11-02T09:00:12Z')).toBe('12 s');
    expect(duration('2026-11-04T09:05:00Z')).toBe('2 d');
    expect(duration('2026-11-02T09:00:00Z')).toBe('0 s');
  });

  it('should be missing without an end', () => {
    expect(duration(null)).toBeNull();
  });
});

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

describe('toSessionsRequest', () => {
  const NONE: SessionFilters = {
    search: '',
    repository: '',
    branch: '',
    status: [],
    role: [],
    period: null,
    link: null,
  };

  it('should leave out empty filters', () => {
    expect(
      toSessionsRequest(NONE, { pageIndex: 3, pageSize: 25, sort: null })
    ).toEqual({ $top: 25, $skip: 50 });
  });

  it('should combine all filters and include the last day', () => {
    const request = toSessionsRequest(
      {
        search: 'login',
        repository: 'acme/shop',
        branch: 'main',
        status: ['FAILED'],
        role: ['backend'],
        // the local day after it, also when the clocks change
        period: { start: new Date(2026, 9, 24), end: new Date(2026, 9, 25) },
        link: 'i1',
      },
      {
        pageIndex: 1,
        pageSize: 10,
        sort: { columnId: 'title', direction: 'asc' },
      }
    );

    expect(request).toEqual({
      search: 'login',
      repository: 'acme/shop',
      branch: 'main',
      status: ['FAILED'],
      agentRole: ['backend'],
      startedFrom: new Date(2026, 9, 24).toISOString(),
      startedTo: new Date(2026, 9, 26).toISOString(),
      link: 'i1',
      $top: 10,
      $skip: 0,
      $sort: ['title,asc'],
    });
  });
});
