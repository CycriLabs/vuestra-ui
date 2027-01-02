import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AgentSessionsApiService } from '@vuestra/agent-sessions/data-access';
import { FeatureShellContainer } from '@vuestra/components/feature-shell-container';
import {
  EnvironmentConfig,
  provideEnvironmentConfig,
} from '@vuestra/core/environment-config';
import { ApiError } from '@vuestra/core/http';
import { provideHttpTesting, settleFixture } from '@vuestra/core/http/testing';
import {
  provideI18nFeatureScope,
  TranslocoTestingModule,
} from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { listOf, SESSION } from '../testing';
import { SessionTranscript } from './session-transcript';

const IMAGE = 'https://tracker.example/pixel.png';
const UNTRUSTED = `![Plan](${IMAGE}) <img src="${IMAGE}" onerror="alert(1)"><script>alert(1)</script> [link](javascript:alert(1))`;

const entry = (type: string, ...content: unknown[]) =>
  JSON.stringify({ type, message: { content } });
const text = (value: string) => ({ type: 'text', text: value });
const call = (input: unknown) => ({
  type: 'tool_use',
  id: 't1',
  name: 'Bash',
  input,
});
const result = (content: unknown, failed = false) => ({
  type: 'tool_result',
  tool_use_id: 't1',
  content,
  is_error: failed,
});

const { label, kind, failed, ...KINDS } = en.transcript.filters;

describe('SessionTranscript', () => {
  let harness: RouterTestingHarness;
  const service = {
    readOne: vi.fn(),
    readFiles: vi.fn(),
    downloadFile: vi.fn(),
  };

  const page = () => harness.fixture.nativeElement as HTMLElement;
  const button = (label: string) =>
    [...page().querySelectorAll('button')].find(element =>
      element.textContent?.includes(label)
    );

  async function settle() {
    await settleFixture(harness.fixture);
    // renders what is deferred until it is in the viewport
    await settleFixture(harness.fixture);
  }

  /** Selects or deselects the kinds of entries in the menu of the filter. */
  async function choose(...names: string[]) {
    for (const name of names) {
      button(kind)?.click();
      await settle();
      [...document.querySelectorAll<HTMLElement>('[role=menuitemcheckbox]')]
        .find(option => option.textContent?.includes(name))
        ?.click();
      await settle();
    }
  }

  /** Opens the page of a session with the files, given as name and lines. */
  async function open(files: Record<string, string[]>, query = '') {
    service.readFiles.mockReturnValue(
      of(listOf(Object.keys(files).map(name => ({ id: name, name, size: 1 }))))
    );
    service.downloadFile.mockImplementation((_: string, id: string) =>
      of(new Blob([files[id].join('\n')]))
    );
    await harness.navigateByUrl(`/agent-sessions/s1/transcript${query}`);
    harness.fixture.detectChanges();
    await settle();
  }

  beforeEach(async () => {
    vi.resetAllMocks();
    // jsdom does not implement it, and the select calls it
    Element.prototype.scrollIntoView = vi.fn();
    // everything is in the viewport
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(private readonly callback: (entries: unknown[]) => void) {}
        observe(target: Element) {
          setTimeout(() => this.callback([{ target, isIntersecting: true }]));
        }
        unobserve = () => undefined;
        disconnect = () => undefined;
      }
    );
    service.readOne.mockReturnValue(of(SESSION));
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Playthrough,
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { filterBar: { clear: 'Clear filters' } } },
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
        provideRouter([
          {
            path: 'agent-sessions/:sessionId',
            component: FeatureShellContainer,
            providers: [
              provideI18nFeatureScope('agentSessions', () =>
                Promise.resolve(en)
              ),
            ],
            children: [{ path: 'transcript', component: SessionTranscript }],
          },
        ]),
        { provide: AgentSessionsApiService, useValue: service },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('should show messages and calls, and results after a click', async () => {
    await open({
      'run-1.jsonl': [
        entry('user', text('Add a **login** page')),
        entry('assistant', call({ command: 'npm test' })),
        entry('user', result('12 tests passed')),
      ],
    });

    expect(page().querySelector('strong')?.textContent).toBe('login');
    expect(page().querySelector('dl')?.textContent).toContain('npm test');
    const line = button('Result of Bash');
    expect(line?.getAttribute('aria-expanded')).toBe('false');
    expect(page().querySelector('long-text.bg-muted')).toBeNull();

    line?.click();
    await settle();
    expect(line?.getAttribute('aria-expanded')).toBe('true');
    expect(page().querySelector('long-text.bg-muted')?.textContent).toContain(
      '12 tests passed'
    );
  });

  it('should show unknown entries and invalid lines on demand', async () => {
    await open({
      'run-1.jsonl': [
        '{"type":"brand-new"}',
        '{"broken',
        entry('user', text('Hello')),
      ],
    });

    expect(page().textContent).toContain('Hello');
    expect(page().textContent).toContain('1 of 3 entries');
    expect(page().textContent).not.toContain('brand-new');

    await choose(en.transcript.filters.other);
    expect(page().textContent).toContain('2 of 3 entries');
    expect(button('brand-new')).toBeDefined();
    expect(button('Unreadable line')).toBeDefined();
    expect(page().querySelector('vx-api-error-box')).toBeNull();
  });

  it('should filter the entries and keep the filters in the URL', async () => {
    const files = {
      'a.jsonl': [
        entry('user', text('Add a login page')),
        entry('assistant', call({ command: 'npm test' })),
        entry('user', result('2 tests failed', true)),
        entry('assistant', text('I look into it')),
      ],
      'b.jsonl': [entry('user', text('Second'))],
    };
    await open(files, '?kind=user,unknown');
    expect(page().textContent).toContain('1 of 4 entries');
    expect(page().textContent).toContain('Add a login page');

    page().querySelector<HTMLElement>('[role=switch]')?.click();
    await settle();
    expect(TestBed.inject(Router).url).toContain('failed=true');
    expect(page().textContent).toContain('3 of 4 entries');
    expect(page().textContent).toContain('npm test');
    expect(
      page().querySelector(`[role=search][aria-label="${label}"]`)?.textContent
    ).toContain(failed);

    page().querySelector<HTMLElement>('[ngCombobox]')?.click();
    await settle();
    document.querySelectorAll<HTMLElement>('[role=option]')[1].click();
    await settle();
    expect(TestBed.inject(Router).url).toContain('failed=true');
    expect(TestBed.inject(Router).url).toContain('kind=user');
    expect(page().textContent).toContain('Second');
  });

  it('should offer to clear filters without matches', async () => {
    await open({ 'a.jsonl': [entry('user', text('Hello'))] }, '?failed=true');
    expect(page().textContent).toContain(en.transcript.noMatches);

    page().querySelector<HTMLElement>('vx-empty-state button')?.click();
    await settle();
    expect(page().textContent).toContain('1 of 1 entries');
    expect(TestBed.inject(Router).url).not.toContain('failed');
  });

  it('should show and expand the texts of the agent around a message', async () => {
    const long = `Long ${'answer '.repeat(100)}**end**`;
    await open(
      {
        'a.jsonl': [
          entry('assistant', text('Short **answer**')),
          entry('user', text('Go on')),
          entry('assistant', call({ command: 'npm test' })),
          entry('assistant', text(long)),
        ],
      },
      '?kind=user'
    );
    expect(page().textContent).toContain('1 of 4 entries');
    const [before, after] = page().querySelectorAll('nearby-text');
    expect(before.textContent).toContain(en.transcript.context.before);
    expect(before.querySelector('strong')?.textContent).toBe('answer');
    expect(before.querySelector('button')).toBeNull();
    expect(after.textContent).toContain(en.transcript.context.after);
    expect(after.textContent).not.toContain('end');

    const more = after.querySelector('button');
    expect(more?.getAttribute('aria-expanded')).toBe('false');
    more?.click();
    await settle();
    expect(more?.getAttribute('aria-expanded')).toBe('true');
    expect(more?.textContent).toContain(en.transcript.context.collapse);
    expect(after.querySelector('strong')?.textContent).toBe('end');
  });

  it('should jump to the place in the full transcript and back', async () => {
    const files = {
      'a.jsonl': [
        entry('assistant', text('Shall I go on?')),
        entry('user', text('Go on')),
        JSON.stringify({ type: 'system' }),
      ],
      'b.jsonl': [entry('user', text('Second'))],
    };
    const marked = () => page().querySelector<HTMLElement>('[aria-current]');
    await open(files, '?kind=user');
    page().querySelector<HTMLElement>('nearby-text a')?.click();
    await settle();

    const router = TestBed.inject(Router);
    expect(router.url).toBe('/agent-sessions/s1/transcript?entry=1');
    expect(page().textContent).toContain('2 of 3 entries');
    expect(marked()?.textContent).toContain('Shall I go on?');
    expect(document.activeElement).toBe(marked());
    expect(page().querySelector('transcript-link')).toBeNull();

    // the way back leads to the message that showed the text
    await harness.navigateByUrl('/agent-sessions/s1/transcript?kind=user');
    await settle();
    expect(marked()).toBeNull();
    expect(document.activeElement?.tagName).toBe('TRANSCRIPT-ENTRY-VIEW');
    expect(document.activeElement?.textContent).toContain('Go on');
    page().querySelector<HTMLElement>('nearby-text a')?.click();
    await settle();

    // another filter leaves the entry
    await choose(KINDS.user);
    expect(router.url).toBe('/agent-sessions/s1/transcript?kind=user');
    expect(marked()).toBeNull();

    await open(files, '?entry=3');
    expect(page().textContent).toContain('3 of 3 entries');
    expect(marked()?.textContent).toContain('system');

    page().querySelector<HTMLElement>('[ngCombobox]')?.click();
    await settle();
    document.querySelectorAll<HTMLElement>('[role=option]')[1].click();
    await settle();
    expect(router.url).not.toContain('entry');
  });

  it('should not use the position of a jump in another transcript', async () => {
    const lines = [entry('user', text('Hello')), entry('user', text('Go on'))];
    await open({ 'a.jsonl': lines, 'b.jsonl': lines }, '?file=b.jsonl&entry=2');
    expect(document.activeElement?.textContent).toContain('Go on');

    // as the back button does, without selecting the transcript in the page
    await harness.navigateByUrl('/agent-sessions/s1/transcript');
    await settle();
    expect(page().textContent).toContain('2 of 2 entries');
    expect(document.activeElement?.tagName).not.toBe('TRANSCRIPT-ENTRY-VIEW');
    expect(page().querySelector('transcript-entry-view[tabindex]')).toBeNull();
  });

  it.each(['0', '4', '-1', '1.5', 'x', ''])(
    'should ignore the unknown entry "%s"',
    async position => {
      await open(
        { 'a.jsonl': [entry('user', text('Hello')), '{"type":"system"}'] },
        `?entry=${position}`
      );
      expect(page().textContent).toContain('1 of 2 entries');
      expect(page().querySelector('[aria-current]')).toBeNull();
    }
  );

  it('should name the filter for internal entries', async () => {
    await open({ 'a.jsonl': ['{"type":"system"}'] });
    expect(page().textContent).toContain(en.transcript.onlyHidden);
  });

  it('should neither run nor load anything from the content', async () => {
    await open({
      'run-1.jsonl': [
        entry('user', text(UNTRUSTED)),
        entry(
          'assistant',
          { type: 'thinking', thinking: UNTRUSTED },
          call({ [UNTRUSTED]: UNTRUSTED })
        ),
        entry('user', result([text(UNTRUSTED)])),
        JSON.stringify({ type: UNTRUSTED }),
        UNTRUSTED,
      ],
    });
    await choose(...Object.values(KINDS));
    page()
      .querySelectorAll<HTMLElement>('button[aria-expanded=false]')
      .forEach(line => line.click());
    await settle();

    const entries = page().querySelector('transcript-entries') as HTMLElement;
    expect(entries.querySelectorAll('button[aria-expanded=true]')).toHaveLength(
      4
    );
    expect(
      entries.querySelector(
        'img, script, iframe, [onerror], [href^="javascript:"]'
      )
    ).toBeNull();
    expect(entries.querySelector(`a[href="${IMAGE}"]`)?.textContent).toBe(
      'Image: Plan'
    );
    // calls and results show the source of the image
    expect(entries.querySelector('dd')?.textContent).toContain(
      `![Plan](${IMAGE})`
    );
  });

  it('should show only the start of a long text', async () => {
    await open({
      'run-1.jsonl': [
        entry('user', result('x'.repeat(800_000))),
        entry('assistant', text('y'.repeat(100_000))),
      ],
    });
    button('Result')?.click();
    await settle();

    const [first, message] = page().querySelectorAll('pre');
    expect(first.textContent).toHaveLength(20_000);
    expect(message.textContent).toHaveLength(20_000);
    button('780,000 characters left')?.click();
    await settle();
    expect(first.textContent).toHaveLength(70_000);
  });

  it('should offer all transcripts and show the one of the URL', async () => {
    const files = {
      'a.jsonl': [entry('user', text('First'))],
      'b.jsonl': [entry('user', text('Second'))],
      'a/subagents/agent-1.jsonl': [entry('user', text('Find the forms'))],
    };
    await open(files);
    expect(page().textContent).toContain('First');
    page().querySelector<HTMLElement>('[ngCombobox]')?.click();
    await settle();
    const options = [
      ...document.querySelectorAll<HTMLElement>('[role=option]'),
    ];
    expect(options).toHaveLength(3);
    Object.keys(files).forEach((name, index) =>
      expect(options[index].textContent).toContain(name)
    );

    options[1].click();
    await settle();
    expect(TestBed.inject(Router).url).toContain('file=b.jsonl');
    expect(page().textContent).toContain('Second');

    await open(files, '?file=a%2Fsubagents%2Fagent-1.jsonl');
    expect(page().textContent).toContain('Find the forms');
  });

  it.each([1, 2])(
    'should offer the transcripts of %i subagents without a main one',
    async count => {
      const names = Array.from(
        { length: count },
        (_, index) => `a/subagents/agent-${index + 1}.jsonl`
      );
      await open(
        Object.fromEntries(
          names.map(name => [name, [entry('user', text(`Task of ${name}`))]])
        )
      );
      expect(page().textContent).toContain(en.transcript.none.onlySubagents);
      expect(page().textContent).not.toContain(en.transcript.none.text);
      expect(service.downloadFile).not.toHaveBeenCalled();

      page().querySelector<HTMLElement>('[ngCombobox]')?.click();
      await settle();
      const options = document.querySelectorAll<HTMLElement>('[role=option]');
      expect(options).toHaveLength(count);
      options[0].click();
      await settle();
      expect(page().textContent).toContain(`Task of ${names[0]}`);
      expect(page().textContent).not.toContain(
        en.transcript.none.onlySubagents
      );
    }
  );

  it('should name an unknown file of the URL', async () => {
    await open(
      { 'a/subagents/agent-1.jsonl': [entry('user', text('Find the forms'))] },
      '?file=missing.jsonl'
    );

    expect(page().textContent).toContain(en.transcript.unknownFile);
    expect(page().textContent).not.toContain(en.transcript.none.onlySubagents);
  });

  it('should show an empty state with the files', async () => {
    await open({ 'notes.txt': [] });

    expect(page().textContent).toContain('No transcript');
    expect(page().textContent).toContain(en.transcript.none.text);
    expect(
      page().querySelector('[aria-label="Download notes.txt"]')
    ).not.toBeNull();
    expect(service.downloadFile).not.toHaveBeenCalled();
  });

  it('should show an error for damaged gzip', async () => {
    await open({ 'run-1.jsonl.gz': ['no gzip'] });

    expect(page().querySelector('vx-api-error-box')?.textContent).toContain(
      'damaged'
    );
  });

  it('should load again after a failed download', async () => {
    const files = { 'run-1.jsonl': [entry('user', text('Hello'))] };
    await open(files);
    service.downloadFile.mockReturnValue(
      throwError(() => new ApiError('Not reachable', 503))
    );
    service.readFiles.mockReturnValue(
      of(listOf([{ id: 'new', name: 'new.jsonl', size: 1 }]))
    );
    await harness.navigateByUrl('/agent-sessions/s2/transcript');
    harness.fixture.detectChanges();
    await settle();
    expect(page().textContent).toContain('Not reachable');

    service.downloadFile.mockReturnValue(
      of(new Blob([files['run-1.jsonl'][0]]))
    );
    button('Try again')?.click();
    await settle();
    expect(page().textContent).toContain('Hello');
  });
});
