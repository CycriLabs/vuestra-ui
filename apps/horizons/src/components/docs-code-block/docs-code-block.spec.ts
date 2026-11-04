import { Clipboard } from '@angular/cdk/clipboard';
import { TestBed } from '@angular/core/testing';
import { CodeHighlightService } from '../../services/code-highlight.service';
import { DocsCodeBlock } from './docs-code-block';

describe('DocsCodeBlock', () => {
  let resolve: (html: string) => void;
  let reject: (error: Error) => void;
  const copy = vi.fn(() => true);

  beforeEach(() => {
    // created up front: `highlight()` is only called once the lazily
    // injected service is loaded
    const highlighted = new Promise<string>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    // may be rejected before the component handles it
    highlighted.catch(() => undefined);
    TestBed.configureTestingModule({
      providers: [
        {
          provide: CodeHighlightService,
          useValue: { highlight: () => highlighted },
        },
        { provide: Clipboard, useValue: { copy } },
      ],
    });
  });

  function create() {
    const fixture = TestBed.createComponent(DocsCodeBlock);
    fixture.componentRef.setInput('code', 'const a = 1;');
    fixture.componentRef.setInput('language', 'ts');
    // not `whenStable()`, which waits for the highlighting
    fixture.detectChanges();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('shows the plain code until it is highlighted', async () => {
    const { fixture, element } = create();

    expect(element.querySelector('pre code')?.textContent).toBe('const a = 1;');
    expect(element.dataset['language']).toBe('ts');

    resolve('<pre class="shiki"><code>highlighted</code></pre>');
    await fixture.whenStable();

    expect(element.querySelector('.shiki')?.textContent).toBe('highlighted');
  });

  it('keeps the plain code if highlighting fails', async () => {
    const { fixture, element } = create();

    reject(new Error('chunk failed'));
    await fixture.whenStable();

    expect(element.querySelector('pre code')?.textContent).toBe('const a = 1;');
  });

  it('shows the language, or the label instead', () => {
    const { fixture, element } = create();
    const label = () =>
      element.querySelector('[data-test="label"]')?.textContent?.trim();

    expect(label()).toBe('TypeScript');

    fixture.componentRef.setInput('label', 'app.config.ts');
    fixture.detectChanges();
    expect(label()).toBe('app.config.ts');
  });

  it('copies the code and shows "Copied" for a moment', () => {
    vi.useFakeTimers();
    const { fixture, element } = create();
    const button =
      element.querySelector<HTMLButtonElement>('[data-test="copy"]');
    const liveRegion = element.querySelector('[aria-live]');

    expect(button?.getAttribute('aria-label')).toBe('Copy TypeScript code');
    button?.click();
    fixture.detectChanges();

    expect(copy).toHaveBeenCalledWith('const a = 1;');
    expect(button?.textContent).toContain('Copied');
    expect(button?.classList).toContain('text-success');
    expect(liveRegion?.textContent?.trim()).toBe('Copied to the clipboard');

    vi.advanceTimersByTime(2000);
    fixture.detectChanges();

    expect(button?.textContent?.trim()).toBe('Copy');
    expect(button?.classList).not.toContain('text-success');
    expect(liveRegion?.textContent?.trim()).toBe('');
    vi.useRealTimers();
  });
});
