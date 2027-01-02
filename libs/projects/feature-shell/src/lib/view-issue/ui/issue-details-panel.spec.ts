import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { InteractiveDatepicker } from '@vuestra/components/interactive-datepicker';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { IssueDto, MilestoneDto, UpdateIssueDto } from '@vuestra/projects/api';
import { MilestonePicker } from '@vuestra/projects/shared';
import en from '../../../i18n/en.json';
import { IssueDetailsPanel } from './issue-details-panel';

const ISSUE = {
  id: 'issue-1',
  businessId: 'WEB-1',
  title: 'Fix it',
  type: 'TASK',
  priority: 'NORMAL',
  startDate: '2026-10-01',
  project: { slug: 'website' },
} as unknown as IssueDto;

describe('IssueDetailsPanel', () => {
  function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: { projects: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
      ],
    });
    const fixture = TestBed.createComponent(IssueDetailsPanel);
    fixture.componentRef.setInput('issue', ISSUE);
    const updates: UpdateIssueDto[] = [];
    fixture.componentInstance.update.subscribe(update => updates.push(update));
    fixture.detectChanges();
    const [start, due] = fixture.debugElement
      .queryAll(By.directive(InteractiveDatepicker))
      .map(
        ({ componentInstance }) => componentInstance as InteractiveDatepicker
      );
    const milestone: MilestonePicker = fixture.debugElement.query(
      By.directive(MilestonePicker)
    ).componentInstance;
    return { start, due, milestone, updates };
  }

  it('shows the dates as days', () => {
    const { start, due } = create();

    expect(start.value()).toEqual(new Date(2026, 9, 1));
    expect(due.value()).toBeNull();
  });

  it('emits picked dates as days', () => {
    const { start, due, updates } = create();

    due.value.set(new Date(2026, 11, 24));
    start.value.set(null);

    expect(updates).toEqual([{ dueDate: '2026-12-24' }, { startDate: null }]);
  });

  it('clears the milestone with an empty ID', () => {
    const { milestone, updates } = create();

    milestone.selected.emit({ id: 'm-1' } as MilestoneDto);
    milestone.selected.emit(undefined);

    // without a value, the backend keeps the milestone
    expect(updates).toEqual([{ milestoneId: 'm-1' }, { milestoneId: '' }]);
  });
});
