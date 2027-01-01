import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PermissionsService } from '@vuestra/access/data-access';
import {
  provideFeatureShellSlotsTesting,
  renderFeatureShellSlot,
} from '@vuestra/components/feature-shell-container/testing';
import { provideI18n, TranslocoService } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { ProjectDto } from '@vuestra/projects/api';
import { of, Subject } from 'rxjs';
import de from '../../i18n/de.json';
import en from '../../i18n/en.json';
import { ViewProject } from './view-project';
import { ViewProjectStore } from './view-project-store';

const project = {
  id: 'p1',
  slug: 'website',
  title: 'Website',
  type: 'SOFTWARE',
  state: 'ACTIVE',
  scrumEnabled: false,
  workflowId: 'w1',
  created: '2026-12-20T10:00:00Z',
} as ProjectDto;

describe('ViewProject', () => {
  const canEdit = signal(true);
  const canManage = signal(true);
  const issueSidebarOpen = signal(false);
  const deleteProjectConfirmation = vi.fn();

  it('should only offer the actions the user may do', async () => {
    const { fixture } = setup();
    await fixture.whenStable();
    const actions = renderFeatureShellSlot('actions');
    const labels = () =>
      Array.from(actions.querySelectorAll('button')).map(
        button => button.textContent?.trim().split(/\s+/)[0]
      );

    expect(labels()).toEqual(['more_horiz', 'group_add', 'edit', 'add']);

    canManage.set(false);
    await fixture.whenStable();
    expect(labels()).toEqual(['edit', 'add']);

    canEdit.set(false);
    await fixture.whenStable();
    expect(labels()).toEqual([]);
  });

  it('should not delete the project with "d" while an issue is open', async () => {
    canManage.set(true);
    const { fixture } = setup();
    await fixture.whenStable();
    const press = () =>
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'd', bubbles: true })
      );

    issueSidebarOpen.set(true);
    press();
    expect(deleteProjectConfirmation).not.toHaveBeenCalled();
    // the menu item still works
    fixture.componentInstance.onDeleteProject({
      target: document.body,
    } as unknown as Event);
    expect(deleteProjectConfirmation).toHaveBeenCalledTimes(1);

    issueSidebarOpen.set(false);
    press();
    expect(deleteProjectConfirmation).toHaveBeenCalledTimes(2);
  });

  function setup() {
    const texts = { projectType: { software: 'Software' } };
    const german = new Subject<object>();
    const query = { data: () => undefined };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideFeatureShellSlotsTesting(),
        { provide: PermissionsService, useValue: { has: () => true } },
        provideI18n({
          config: {
            availableLangs: ['en', 'de'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
            missingHandler: { logMissingKey: false },
          },
          loader: class {
            getTranslation = (lang: string) =>
              lang === 'de' ? german : of({ ...texts, projects: en });
          },
        }),
        provideL10n({ langToLocaleMapping: { en: 'en-US', de: 'de-DE' } }),
      ],
    });
    TestBed.overrideComponent(ViewProject, {
      set: {
        providers: [
          {
            provide: ViewProjectStore,
            useValue: {
              projectQuery: {
                data: signal(project),
                isLoading: () => false,
                isError: () => false,
                isSuccess: () => true,
              },
              creatorName: signal('Alice Drop'),
              issueSidebarOpen,
              deleteProjectConfirmation,
              canEdit,
              canManage,
              canCreateIssues: canEdit,
              issuesQuery: query,
              backlogIssuesQuery: query,
              milestonesQuery: query,
            },
          },
        ],
      },
    });
    return { fixture: TestBed.createComponent(ViewProject), german, texts };
  }

  it('should translate the description once a new language is loaded', async () => {
    const { fixture, german, texts } = setup();
    await fixture.whenStable();
    const description = renderFeatureShellSlot('description');
    await fixture.whenStable();
    expect(description.textContent?.trim()).toBe(
      'Software project. Created by Alice Drop on Dec 20, 2026.'
    );

    TestBed.inject(TranslocoService).setActiveLang('de');
    await fixture.whenStable();
    expect(description.textContent).not.toContain('secViewProject');

    german.next({ ...texts, projects: de });
    german.complete();
    await fixture.whenStable();
    expect(description.textContent?.trim()).toBe(
      de.secViewProject.description
        .replace('{{type}}', 'Software')
        .replace('{{creator}}', 'Alice Drop')
        .replace('{{date}}', '20.12.2026')
    );
  });
});
