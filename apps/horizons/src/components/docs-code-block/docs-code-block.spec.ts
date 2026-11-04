import { TestBed } from '@angular/core/testing';
import { CodeHighlightService } from '../../services/code-highlight.service';
import { DocsCodeBlock } from './docs-code-block';

describe('DocsCodeBlock', () => {
  let resolve: (html: string) => void;
  let reject: (error: Error) => void;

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
});
