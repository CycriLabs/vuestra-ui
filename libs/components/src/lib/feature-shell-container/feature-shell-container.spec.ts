import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { ROUTE_TITLE } from '@vuestra/core/common';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { FeatureShellContainer } from './feature-shell-container';
import { FeatureShellSlotImports } from './feature-shell-slots';

@Component({
  selector: 'vx-test-page',
  imports: [FeatureShellSlotImports],
  template: `
    <span *vxShellTitle>Page title</span>
    <span *vxShellBadge>Page badge</span>
    <span *vxShellTags>Page tags</span>
    <span *vxShellDescription>Page description</span>
    <button *vxShellActions>Page action</button>
    <nav *vxShellMenubar>Page menubar</nav>
    <p>Page content</p>
  `,
})
class TestPage {}

@Component({
  selector: 'vx-test-plain-page',
  template: `<p>Plain content</p>`,
})
class TestPlainPage {}

@Component({
  selector: 'vx-test-shell',
  imports: [FeatureShellContainer, FeatureShellSlotImports],
  template: `
    <vx-feature-shell-container fallbackTitle="fallback">
      @if (withSidebar()) {
        <aside *vxShellSidebar>Shell sidebar</aside>
      }
      <button *vxShellActions>Shell action</button>
    </vx-feature-shell-container>
  `,
})
class TestShell {
  readonly withSidebar = signal(true);
}

describe('FeatureShellContainer', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TestShell,
        TranslocoTestingModule.forRoot({
          langs: { en: { fallback: 'Fallback' } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([
          { path: 'page', component: TestPage },
          { path: 'plain', component: TestPlainPage },
        ]),
        { provide: ROUTE_TITLE, useValue: signal('') },
      ],
    });
  });

  async function render(url: string) {
    const fixture = TestBed.createComponent(TestShell);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return fixture;
  }

  function text(fixture: { nativeElement: HTMLElement }, selector: string) {
    return fixture.nativeElement.querySelector(selector)?.textContent?.trim();
  }

  it('renders the slots of a routed page in the heading', async () => {
    const fixture = await render('/page');

    expect(text(fixture, 'vx-heading-title h1')).toBe('Page title');
    expect(text(fixture, 'vx-heading-badge')).toBe('Page badge');
    expect(text(fixture, 'vx-heading-tags')).toBe('Page tags');
    expect(text(fixture, 'vx-heading-description')).toBe('Page description');
    expect(text(fixture, 'vx-heading-actions')).toBe('Page action');
    expect(text(fixture, 'vx-heading-menubar')).toBe('Page menubar');
    expect(fixture.nativeElement.querySelectorAll('h1').length).toBe(1);
  });

  it('falls back to the shell content once the page is left', async () => {
    const fixture = await render('/page');

    await TestBed.inject(Router).navigateByUrl('/plain');
    await fixture.whenStable();

    expect(text(fixture, 'vx-heading-title h1')).toBe('Fallback');
    expect(text(fixture, 'vx-heading-actions')).toBe('Shell action');
    expect(fixture.nativeElement.querySelector('vx-heading-menubar')).toBe(
      null
    );
  });

  it('shows the sidebar only while one is registered', async () => {
    const fixture = await render('/plain');
    expect(text(fixture, 'aside')).toBe('Shell sidebar');

    fixture.componentInstance.withSidebar.set(false);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('aside')).toBe(null);
  });
});
