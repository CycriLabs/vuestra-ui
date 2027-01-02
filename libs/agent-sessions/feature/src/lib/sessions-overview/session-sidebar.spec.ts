import { Location } from '@angular/common';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AgentSessionDto } from '@vuestra/agent-sessions/api';
import { AgentSessionsApiService } from '@vuestra/agent-sessions/data-access';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import { TranslocoService, TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { IssuesApiService } from '@vuestra/projects/data-access';
import { of, throwError } from 'rxjs';
import de from '../../i18n/de.json';
import en from '../../i18n/en.json';
import { listOf, SESSION } from '../testing';
import { SessionsOverview } from './sessions-overview';

@Component({ template: '' })
class AnotherPage {}

const SESSIONS: AgentSessionDto[] = [
  {
    ...SESSION,
    handoffSummary: 'The **form** is done.',
    links: [
      { type: 'GITHUB_ISSUE', url: 'https://github.com/acme/shop/issues/3' },
    ],
    tokenUsage: {
      input: 48210,
      output: 61034,
      cacheRead: 1043500,
      cacheWrite: 82311,
    },
  },
  { ...SESSION, id: 's2', title: 'Write docs', tokenUsage: { input: 950 } },
  { ...SESSION, id: 's3', title: 'Warm up', tokenUsage: { output: 0 } },
  { ...SESSION, id: 's4', title: 'Check the cart' },
];

describe('SessionSidebar', () => {
  let harness: RouterTestingHarness;
  const read = vi.fn();
  const readOne = vi.fn();

  const page = () => harness.routeNativeElement as HTMLElement;
  const sidebar = () =>
    page().querySelector<HTMLElement>('session-sidebar section');
  const rows = () =>
    Array.from(page().querySelectorAll<HTMLElement>('tbody tr'));
  const show = (title: string) =>
    page().querySelector<HTMLElement>(
      `button[aria-label="Show details of “${title}”"]`
    );
  const inSidebar = (label: string) =>
    sidebar()?.querySelector<HTMLElement>(`[aria-label="${label}"]`);
  const url = () => TestBed.inject(Router).url;
  const settle = () => settleFixture(harness.fixture);

  async function open(query = '') {
    await harness.navigateByUrl(`/agent-sessions${query}`);
    harness.fixture.detectChanges();
    await settle();
  }

  async function click(element: HTMLElement | null | undefined) {
    expect(element).toBeTruthy();
    element?.click();
    await settle();
  }

  async function escape(target: EventTarget = document.body) {
    target.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      })
    );
    await settle();
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    read.mockReturnValue(of(listOf(SESSIONS)));
    readOne.mockImplementation((id: string) => {
      const session = SESSIONS.find(candidate => candidate.id === id);
      return session
        ? of(session)
        : throwError(() => new ApiError('Not found', 404));
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { agentSessions: en }, de: { agentSessions: de } },
          translocoConfig: {
            availableLangs: ['en', 'de'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
          },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideEnvironmentConfig({
          languages: ['en', 'de'],
          defaultLanguage: 'en',
        } as EnvironmentConfig),
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US', de: 'de-DE' } }),
        provideRouter([
          { path: 'agent-sessions', component: SessionsOverview },
          { path: '**', component: AnotherPage },
        ]),
        { provide: AgentSessionsApiService, useValue: { read, readOne } },
        { provide: IssuesApiService, useValue: {} },
      ],
    });
    // for the back button
    TestBed.inject(Router).setUpLocationChangeListener();
    harness = await RouterTestingHarness.create();
    // only elements of the document can have the focus
    document.body.append(harness.fixture.nativeElement);
  });

  afterEach(() => harness.fixture.nativeElement.remove());

  it('should show the sum of the tokens and describe it with all numbers', async () => {
    await open();
    const cells = () =>
      rows().map(row => row.querySelector('session-tokens') as HTMLElement);
    const description = (cell: HTMLElement) =>
      document
        .getElementById(
          cell
            .querySelector('[tabindex="0"]')
            ?.getAttribute('aria-describedby') ?? ''
        )
        ?.textContent?.split('\n');

    expect(cells().map(cell => cell.textContent?.trim())).toEqual([
      '1.2M',
      '950',
      '0',
      '—',
    ]);
    expect(description(cells()[0])).toEqual([
      'Input tokens: 48,210',
      'Output tokens: 61,034',
      'Cache read: 1,043,500',
      'Cache written: 82,311',
    ]);
    expect(description(cells()[2])).toEqual([
      'Input tokens: Unknown',
      'Output tokens: 0',
      'Cache read: Unknown',
      'Cache written: Unknown',
    ]);
    expect(cells()[3].querySelector('[tabindex]')).toBeNull();

    TestBed.inject(TranslocoService).setActiveLang('de');
    await settle();
    expect(cells()[0].textContent?.trim()).toBe('1,2\u00a0Mio.');
    expect(description(cells()[0])?.[0]).toBe('Eingabe-Tokens: 48.210');
  });

  it('should not offer to sort by the tokens', async () => {
    await open();
    const header = Array.from(page().querySelectorAll('th')).find(
      cell => cell.textContent?.trim() === 'Tokens'
    );
    expect(header).toBeDefined();
    expect(header?.querySelector('button')).toBeNull();
    expect(header?.hasAttribute('aria-sort')).toBe(false);
  });

  it('should open a session with its row, switch and close', async () => {
    await open('?page=1&branch=main');
    expect(sidebar()).toBeNull();

    await click(rows()[0]);
    expect(url()).toContain('session=s1');
    expect(url()).toContain('branch=main');
    expect(sidebar()?.getAttribute('aria-label')).toBe(
      'Details of the session “Add a login page”'
    );
    expect(sidebar()?.querySelector('strong')?.textContent).toBe('form');
    expect(sidebar()?.textContent).toContain('48,210');
    expect(
      sidebar()?.querySelector('a[href="/agent-sessions/s1/transcript"]')
    ).not.toBeNull();
    expect(document.activeElement).toBe(sidebar());
    expect(rows().map(row => row.dataset['selected'])).toEqual([
      'true',
      'false',
      'false',
      'false',
    ]);

    await click(rows()[1]);
    expect(url()).toContain('session=s2');
    expect(sidebar()?.textContent).toContain(
      'The agent has not written a handoff summary.'
    );

    TestBed.inject(Location).back();
    // the router reacts to the browser in a later task
    await vi.waitFor(() => expect(url()).toContain('session=s1'));
    await settle();
    expect(sidebar()?.querySelector('h2')?.textContent).toContain(
      'Add a login page'
    );

    await click(inSidebar('Close details'));
    expect(sidebar()).toBeNull();
    expect(url()).not.toContain('session=');
    expect(url()).toContain('branch=main');
    expect(document.activeElement).toBe(show('Add a login page'));
  });

  it('should open with the button of a row and close with Escape', async () => {
    await open();
    await click(show('Write docs'));
    expect(url()).toContain('session=s2');
    expect(show('Write docs')?.getAttribute('aria-current')).toBe('true');

    // again: back into the sidebar
    show('Write docs')?.focus();
    await click(show('Write docs'));
    expect(document.activeElement).toBe(sidebar());

    await escape(document.activeElement as HTMLElement);
    expect(sidebar()).toBeNull();
    expect(document.activeElement).toBe(show('Write docs'));
  });

  it('should not open with the links of a row', async () => {
    await open();
    await click(rows()[0].querySelector<HTMLElement>('session-link a'));
    expect(url()).toBe('/agent-sessions');

    await click(
      rows()[0].querySelector<HTMLElement>('a[href="/agent-sessions/s1"]')
    );
    expect(url()).toBe('/agent-sessions/s1');
  });

  it('should keep a session open that is not in the list', async () => {
    read.mockReturnValue(of(listOf([])));
    await open('?session=s1&search=docs');

    expect(page().textContent).toContain('No matching sessions');
    expect(sidebar()?.textContent).toContain('Add a login page');
  });

  it('should tell that a session is unknown and keep the list', async () => {
    await open('?session=gone');

    expect(sidebar()?.textContent).toContain('Session not found');
    expect(sidebar()?.textContent).not.toContain('Try again');
    expect(rows()).toHaveLength(4);
    expect(url()).toBe('/agent-sessions?session=gone');

    await escape();
    expect(sidebar()).toBeNull();
  });

  it('should offer to load a session again after an error', async () => {
    readOne.mockReturnValueOnce(throwError(() => new ApiError('Down', 500)));
    await open('?session=s1');
    expect(sidebar()?.textContent).toContain('Down');
    expect(rows()).toHaveLength(4);

    const retry = Array.from(sidebar()?.querySelectorAll('button') ?? []).find(
      button => button.textContent?.includes('Try again')
    );
    retry?.focus();
    await click(retry);
    expect(sidebar()?.textContent).toContain('Add a login page');
    expect(document.activeElement).toBe(sidebar());
  });
});
