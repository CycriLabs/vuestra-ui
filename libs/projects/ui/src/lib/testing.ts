import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';

/** Transloco with the labels the UI blocks use, for specs. */
export function provideUiTesting() {
  return {
    imports: [
      TranslocoTestingModule.forRoot({
        langs: {
          en: {
            projects: {
              labels: {
                overdue: 'overdue',
                unassigned: 'Unassigned',
                sprintEnd: {
                  daysLeft: '{{ days }} days left',
                  lastDay: 'Last day',
                  endedYesterday: 'Ended yesterday',
                  endedDaysAgo: 'Ended {{ ago }} days ago',
                },
              },
            },
            projectState: { active: 'Active', archived: 'Archived' },
            projectType: { marketing: 'Marketing' },
            issuePriority: {
              urgent: 'Urgent',
              high: 'High',
              normal: 'Normal',
              low: 'Low',
            },
          },
        },
        translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        preloadLangs: true,
      }),
    ],
    providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
  };
}

export function text(element: Element | null): string {
  return element?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
}
