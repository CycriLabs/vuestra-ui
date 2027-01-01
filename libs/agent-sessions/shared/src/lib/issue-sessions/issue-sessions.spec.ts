import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import {
  AgentSessionDto,
  AgentSessionsRequestParamDto,
} from '@vuestra/agent-sessions/api';
import {
  AGENT_SESSIONS_KEYS,
  AgentSessionsApiService,
} from '@vuestra/agent-sessions/data-access';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { ApiError, MUTATION_NOTIFIER, QueryClient } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { IssuesApiService } from '@vuestra/projects/data-access';
import { NEVER, of, throwError } from 'rxjs';
import de from '../../i18n/de.json';
import en from '../../i18n/en.json';
import { IssueSessions } from './issue-sessions';
import { LinkSessionForm } from './link-session-form';

// jsdom lacks the popover API, without which the CDK skips inline overlays
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;
// jsdom does not scroll
Element.prototype.scrollIntoView ??= () => undefined;

/** Without the optional values, which the backend leaves out. */
function session(
  id: string,
  other: Partial<AgentSessionDto> = {}
): AgentSessionDto {
  return {
    id,
    externalId: `run-${id}`,
    tool: 'demo-agent',
    title: `Session ${id}`,
    startTime: '2026-11-02T09:00:00Z',
    status: 'COMPLETED',
    links: [{ type: 'VUESTRA_ISSUE', issueId: 'i1' }],
    ownerType: 'PERSON',
    ownerId: 'p1',
    visibility: 'PRIVATE',
    myPermission: 'WRITE',
    ...other,
  };
}

function listOf<T>(data: T[], totalCount = data.length) {
  return {
    data,
    meta: { count: data.length, filterCount: totalCount, totalCount },
  };
}

describe('IssueSessions', () => {
  let fixture: ComponentFixture<IssueSessions>;
  /** The sessions of each issue, as the backend has them. */
  let linked: Record<string, AgentSessionDto[]>;
  let linkable: AgentSessionDto[];
  const service = { read: vi.fn(), linkIssue: vi.fn(), unlinkIssue: vi.fn() };
  const notifier = { success: vi.fn(), error: vi.fn() };

  const element = () => fixture.nativeElement as HTMLElement;
  const text = () => element().textContent ?? '';
  const settle = () => settleFixture(fixture);
  const button = (label: string) =>
    [...element().querySelectorAll('button')].find(
      candidate =>
        candidate.getAttribute('aria-label') === label ||
        candidate.textContent?.trim().endsWith(label)
    );
  const form = () =>
    fixture.debugElement.query(By.directive(LinkSessionForm))
      ?.componentInstance as LinkSessionForm | undefined;

  async function click(label: string) {
    const found = button(label);
    if (!found) {
      throw new Error(`No button "${label}"`);
    }
    found.click();
    await settle();
  }

  async function open() {
    fixture = TestBed.createComponent(IssueSessions);
    fixture.componentRef.setInput('issueId', 'i1');
    fixture.detectChanges();
    await settle();
  }

  async function openSelect() {
    await click('Link session');
    form()!['expanded'].set(true);
    await settle();
  }

  async function choose(chosen: AgentSessionDto) {
    form()!['model'].set({ session: chosen });
    await settle();
    element()
      .querySelector('form')!
      .dispatchEvent(new Event('submit', { cancelable: true }));
    await settle();
  }

  beforeEach(() => {
    vi.resetAllMocks();
    linked = { i1: [session('s1')] };
    linkable = [];
    service.read.mockImplementation((params: AgentSessionsRequestParamDto) => {
      const all = params.link ? (linked[params.link] ?? []) : linkable;
      return of(listOf(all.slice(0, params.$top), all.length));
    });
    service.linkIssue.mockReturnValue(of(undefined));
    service.unlinkIssue.mockReturnValue(of(undefined));
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: { agentSessionsShared: en },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideEnvironmentConfig({
          languages: ['en'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        provideRouter([]),
        { provide: AgentSessionsApiService, useValue: service },
        { provide: IssuesApiService, useValue: {} },
        { provide: MUTATION_NOTIFIER, useValue: notifier },
      ],
    });
  });

  it('should show the sessions with their pull requests only', async () => {
    linked['i1'] = [
      session('s1', {
        agentRole: 'backend',
        links: [
          { type: 'VUESTRA_ISSUE', issueId: 'i1' },
          {
            type: 'GITHUB_ISSUE',
            url: 'https://github.com/acme/shop/issues/3',
          },
          {
            type: 'GITHUB_PULL_REQUEST',
            url: 'https://github.com/acme/shop/pull/7',
          },
        ],
      }),
    ];
    await open();

    expect(service.read).toHaveBeenCalledWith({
      link: 'i1',
      $top: 10,
      $sort: ['startTime,desc'],
    });
    expect(
      element()
        .querySelector('a[href="/agent-sessions/s1"]')
        ?.textContent?.trim()
    ).toBe('Session s1');
    expect(text()).toContain('backend');
    expect(text()).toContain('Completed');
    expect(text()).toContain('Nov 2, 2026');
    expect(text()).toContain('shop#7');
    expect(text()).not.toContain('shop#3');
    expect(text()).not.toContain('Show all');
  });

  it('should show a session without role and links', async () => {
    linked['i1'] = [
      session('s1', { links: undefined as unknown as [], agentRole: null }),
    ];
    await open();

    expect(text()).toContain('Session s1');
    expect(text().match(/—/g)).toHaveLength(2);
  });

  it('should link to all sessions of the issue if there are more', async () => {
    linked['i1'] = Array.from({ length: 11 }, (_, i) => session(`s${i}`));
    await open();

    expect(element().querySelectorAll('tbody tr')).toHaveLength(10);
    const all = element().querySelector('a[href="/agent-sessions?link=i1"]');
    expect(all?.textContent?.trim()).toBe('Show all');
  });

  it('should show the same without sessions and without access', async () => {
    linked['i1'] = [];
    await open();

    expect(text()).toContain('No agent sessions yet');
    expect(element().querySelector('table')).toBeNull();
    expect(text()).not.toContain('Show all');
  });

  it('should show a placeholder while loading, and an error', async () => {
    service.read.mockReturnValue(NEVER);
    fixture = TestBed.createComponent(IssueSessions);
    fixture.componentRef.setInput('issueId', 'i1');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(element().querySelector('vx-skeleton')).not.toBeNull();
    });
    expect(text()).not.toContain('No agent sessions yet');

    service.read.mockReturnValue(
      throwError(() => new ApiError('Out of order', 500))
    );
    fixture.componentRef.setInput('issueId', 'i2');
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(
        element().querySelector('vx-api-error-box')?.textContent
      ).toContain('Out of order');
    });
  });

  it('should never show the sessions of the previous issue', async () => {
    await open();
    await click('Link session');
    service.read.mockReturnValue(NEVER);

    fixture.componentRef.setInput('issueId', 'i2');
    fixture.detectChanges();

    expect(text()).not.toContain('Session s1');
    expect(element().querySelector('vx-skeleton')).not.toBeNull();
    expect(form()).toBeUndefined();
  });

  it('should offer the sessions that can be linked', async () => {
    linked['i1'] = [session('s1'), session('s2')];
    linkable = [
      session('s1'),
      session('s3', { agentRole: 'docs', links: [] }),
      session('s2'),
    ];
    await open();
    await openSelect();

    expect(service.read).toHaveBeenLastCalledWith({
      permission: 'WRITE',
      // 10 and the linked ones, which are left out
      $top: 12,
      $sort: ['startTime,desc'],
    });
    const options = [...document.querySelectorAll('[role=option]')];
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain('Session s3');
    expect(options[0].textContent).toContain('docs');
    expect(options[0].textContent).toContain('Nov 2, 2026');

    const input = element().querySelector<HTMLInputElement>('form input');
    input!.value = 'login';
    input!.dispatchEvent(new Event('input', { bubbles: true }));
    // the select waits until the user stops typing
    await vi.waitFor(() =>
      expect(service.read).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'login', permission: 'WRITE' })
      )
    );
    await settle();
  });

  it('should link a session and show it', async () => {
    linked['i1'] = [];
    const chosen = session('s3', { links: [] });
    service.linkIssue.mockImplementation(() => {
      linked['i1'] = [session('s3')];
      return of(undefined);
    });
    await open();
    const client = TestBed.inject(QueryClient);
    client.setQueryData(AGENT_SESSIONS_KEYS.session('s3'), chosen);
    client.setQueryData(AGENT_SESSIONS_KEYS.list({ $top: 25 }), listOf([]));
    await click('Link session');
    await choose(chosen);

    expect(service.linkIssue).toHaveBeenCalledExactlyOnceWith('s3', 'i1');
    expect(text()).toContain('Session s3');
    expect(form()).toBeUndefined();
    expect(notifier.success).toHaveBeenCalledWith(
      expect.objectContaining({ params: { title: 'Session s3' } })
    );
    // the details and the list of sessions load again
    for (const key of [
      AGENT_SESSIONS_KEYS.session('s3'),
      AGENT_SESSIONS_KEYS.list({ $top: 25 }),
    ]) {
      expect(client.getQueryState(key)?.isInvalidated).toBe(true);
    }
  });

  it('should not link without a session', async () => {
    await open();
    await click('Link session');
    await click('Link');

    expect(service.linkIssue).not.toHaveBeenCalled();
    await click('Cancel');
    expect(form()).toBeUndefined();
  });

  it('should keep the form and the sessions if linking fails', async () => {
    service.linkIssue.mockReturnValue(
      throwError(() => new ApiError('Not allowed', 403))
    );
    await open();
    await click('Link session');
    await choose(session('s3', { links: [] }));

    expect(notifier.error).toHaveBeenCalledWith({
      title: 'agentSessionsShared.issueSessions.notify.linkErrorTitle',
      message: 'Not allowed',
      params: undefined,
    });
    // the form keeps the chosen session
    expect(form()).toBeDefined();
    const rows = element().querySelector('tbody')?.textContent;
    expect(rows).toContain('Session s1');
    expect(rows).not.toContain('Session s3');
  });

  async function removeLink(title: string) {
    await click(`Actions for “${title}”`);
    const item = [
      ...document.querySelectorAll<HTMLElement>('[role=menuitem]'),
    ].find(({ textContent }) => textContent?.includes('Remove link'));
    item!.click();
    await settle();
  }

  it('should remove a link', async () => {
    linked['i1'] = [session('s1'), session('s2')];
    service.unlinkIssue.mockImplementation((id: string) => {
      linked['i1'] = linked['i1'].filter(other => other.id !== id);
      return of(undefined);
    });
    await open();
    await removeLink('Session s1');

    expect(service.unlinkIssue).toHaveBeenCalledExactlyOnceWith('s1', 'i1');
    expect(text()).not.toContain('Session s1');
    expect(text()).toContain('Session s2');
    expect(notifier.success).toHaveBeenCalled();
  });

  it('should show what the backend has if removing fails', async () => {
    service.unlinkIssue.mockReturnValue(
      throwError(() => new ApiError('Out of order', 500))
    );
    await open();
    service.read.mockClear();
    await removeLink('Session s1');

    expect(notifier.error).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'agentSessionsShared.issueSessions.notify.unlinkErrorTitle',
      })
    );
    expect(service.read).toHaveBeenCalled();
    expect(text()).toContain('Session s1');
  });

  it('should offer to remove the links of changeable sessions only', async () => {
    linked['i1'] = [
      session('s1', { myPermission: 'READ' }),
      session('s2', { myPermission: 'MANAGE' }),
    ];
    await open();

    expect(button('Actions for “Session s1”')).toBeUndefined();
    expect(button('Actions for “Session s2”')).toBeDefined();
    // linking needs the permission on the other session, not on these
    expect(button('Link session')?.disabled).toBe(false);
  });

  it('should have the same texts in German', () => {
    const keys = (value: object, prefix = ''): string[] =>
      Object.entries(value).flatMap(([key, child]) =>
        typeof child === 'string'
          ? [prefix + key]
          : keys(child, `${prefix}${key}.`)
      );
    expect(keys(de)).toEqual(keys(en));
  });
});
