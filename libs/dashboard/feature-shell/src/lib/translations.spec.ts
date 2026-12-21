import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { DashboardsRepository } from '@vuestra/dashboard/data-access';
import de from '../i18n/de.json';
import en from '../i18n/en.json';

const SCOPE = 'dashboards';

/** The keys of a translation file, prefixed with the scope. */
function keysOf(translation: object, prefix = SCOPE): string[] {
  return Object.entries(translation).flatMap(([key, value]) =>
    typeof value === 'object'
      ? keysOf(value, `${prefix}.${key}`)
      : [`${prefix}.${key}`]
  );
}

describe('dashboards translations', () => {
  it('should have the same keys in all languages', () => {
    expect(keysOf(de).sort()).toEqual(keysOf(en).sort());
  });

  it('should translate the notifications of the dashboard mutations', () => {
    TestBed.configureTestingModule({ providers: [provideHttpTesting()] });
    const repository = TestBed.inject(DashboardsRepository);

    const notificationKeys = [
      repository.createDashboard(),
      repository.updateWidgets(),
    ].flatMap(({ meta }) =>
      [meta?.notify?.success, meta?.notify?.error].flatMap(notification =>
        notification
          ? [notification.title, notification.message].filter(Boolean)
          : []
      )
    );

    expect(notificationKeys).toHaveLength(6);
    for (const translation of [en, de]) {
      expect(keysOf(translation)).toEqual(
        expect.arrayContaining(notificationKeys)
      );
    }
  });
});
