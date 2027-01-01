import de from '../i18n/de.json';
import en from '../i18n/en.json';

describe('projects widgets translations', () => {
  it('should have the same keys in all languages', () => {
    expect(Object.keys(de.assignedIssues).sort()).toEqual(
      Object.keys(en.assignedIssues).sort()
    );
  });
});
