import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import en from '../../i18n/en.json';
import { ProjectRecentIssues } from './project-recent-issues';
import { ViewProjectStore } from './view-project-store';

describe('ProjectRecentIssues', () => {
  const isLoading = signal(true);
  const data = signal<{ data: unknown[] } | undefined>(undefined);

  async function render() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { projects: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        {
          provide: ViewProjectStore,
          useValue: { issuesQuery: { isLoading, data, isError: () => false } },
        },
      ],
    });
    const fixture = TestBed.createComponent(ProjectRecentIssues);
    await fixture.whenStable();
    return fixture;
  }

  it('should show the empty state only once the issues are loaded', async () => {
    const fixture = await render();
    const emptyText = en.secViewProject.noIssuesDescription;

    expect(fixture.nativeElement.textContent).not.toContain(emptyText);
    expect(fixture.nativeElement.querySelectorAll('vx-skeleton')).toHaveLength(
      5
    );

    data.set({ data: [] });
    isLoading.set(false);
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain(emptyText);
    expect(fixture.nativeElement.querySelector('vx-skeleton')).toBeNull();
  });
});
