import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@vuestra/core/i18n';
import { injectBreadcrumbLabel } from './breadcrumb-labels';
import { BreadcrumbComponent } from './breadcrumb.component';

const name = signal<string | undefined>('Mobile App');

@Component({ template: '' })
class ProjectPage {
  constructor() {
    injectBreadcrumbLabel(() => name(), { parent: true });
  }
}

/** An issue of a project, which also names the project route above it. */
@Component({ template: '' })
class IssuePage {
  constructor() {
    injectBreadcrumbLabel(() => 'MOB-1');
    injectBreadcrumbLabel(() => name(), { parent: true });
  }
}

@Component({
  imports: [BreadcrumbComponent, RouterOutlet],
  template: `<vx-breadcrumb /><router-outlet />`,
})
class TestHost {}

describe('BreadcrumbComponent', () => {
  beforeEach(() => {
    name.set('Mobile App');
    TestBed.configureTestingModule({
      imports: [
        TestHost,
        TranslocoTestingModule.forRoot({
          langs: { en: { home: 'Home', projects: 'Projects', view: 'View' } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([
          {
            path: 'projects',
            title: 'projects',
            children: [
              {
                path: ':slug',
                title: 'view',
                children: [
                  { path: 'issues/:key', title: 'view', component: IssuePage },
                  { path: '', component: ProjectPage },
                ],
              },
            ],
          },
        ]),
      ],
    });
  });

  async function labels(url = '/projects/mobile-app') {
    const fixture = TestBed.createComponent(TestHost);
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
    return () =>
      Array.from(
        fixture.nativeElement.querySelectorAll('li') as NodeListOf<HTMLElement>
      ).map(item => item.textContent?.trim());
  }

  it('shows the label a page sets instead of its route title', async () => {
    const read = await labels();

    expect(read()).toEqual(['Home', 'Projects', 'Mobile App']);
  });

  it('falls back to the route title without a label', async () => {
    name.set(undefined);
    const read = await labels();

    expect(read()).toEqual(['Home', 'Projects', 'View']);
  });

  it('leaves out a title whose translations are not loaded yet', async () => {
    name.set(undefined);
    TestBed.inject(Router).config[0].children![0].title = 'feature.view';
    const read = await labels();

    expect(read()).toEqual(['Home', 'Projects']);

    TestBed.inject(TranslocoService).setTranslation(
      { feature: { view: 'View project' } },
      'en'
    );
    TestBed.inject(TranslocoService).setActiveLang('en');
    TestBed.tick();

    expect(read()).toEqual(['Home', 'Projects', 'View project']);
  });

  it('labels the parent route, e.g. the project above an issue', async () => {
    const read = await labels('/projects/mobile-app/issues/MOB-1');

    expect(read()).toEqual(['Home', 'Projects', 'Mobile App', 'MOB-1']);
  });
});
