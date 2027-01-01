import { Component, inject } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { FilterBar } from '@vuestra/components/filter-bar';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { PersonsRequestParamDto, PersonSummaryDto } from '@vuestra/persons/api';
import { PersonsClient } from '@vuestra/persons/data-access';
import { Observable, of, throwError } from 'rxjs';
import en from '../../i18n/en.json';
import { IssuesOverviewStore } from './issues-overview-store';

const ALEX: PersonSummaryDto = {
  id: 'alex',
  firstName: 'Alex',
  lastName: 'Adams',
  email: 'alex@example.test',
};
const ZOE: PersonSummaryDto = { id: 'zoe', firstName: 'Zoe', lastName: 'Zane' };

@Component({
  imports: [FilterBar],
  template: `<vx-filter-bar [state]="store.filters" />`,
  providers: [IssuesOverviewStore],
})
class TestHost {
  readonly store = inject(IssuesOverviewStore);
}

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;
Element.prototype.scrollIntoView ??= () => undefined;

/** Only Alex is among the first persons; Zoe is found by her name or ID. */
function readPersons(params: PersonsRequestParamDto) {
  const found = params.id
    ? [ALEX, ZOE].filter(person => params.id?.includes(person.id))
    : params.search
      ? [ZOE].filter(() => params.search === 'zoe')
      : [ALEX];
  return of({
    data: found,
    meta: { count: found.length, filterCount: found.length, totalCount: 2 },
  });
}

describe('IssuesOverviewStore', () => {
  async function create(
    read: (params: PersonsRequestParamDto) => Observable<unknown> = readPersons
  ) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              projects: en,
              filterChip: { noMatches: 'No matches', error: 'Not loaded' },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [
        provideRouter([]),
        provideHttpTesting(),
        provideL10n({ langToLocaleMapping: { en: 'en-US' } }),
        { provide: PersonsClient, useValue: { read } },
      ],
    });
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();
    const empty = {
      data: [],
      meta: { count: 0, filterCount: 0, totalCount: 0 },
    };
    (await expectRequest(r => r.url.endsWith('/query/projects'))).flush(empty);
    (await expectRequest(r => r.url.endsWith('/workflows'))).flush(empty);
    await settleFixture(fixture);
    return { fixture, filters: fixture.componentInstance.store.filters };
  }

  function chip(): HTMLButtonElement {
    const match = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[vx-filter-chip]')
    ).find(button => button.textContent?.includes('Assignee'));
    if (!match) {
      throw new Error('No filter for the assignee');
    }
    return match;
  }

  function options() {
    return Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]')
    );
  }

  /** Name and email of the listed persons. */
  function listed() {
    return options().map(option =>
      Array.from(option.querySelectorAll('.truncate')).map(part =>
        part.textContent?.trim()
      )
    );
  }

  function search(text: string) {
    const input = document.querySelector<HTMLInputElement>(
      '[data-test="popup"] input'
    );
    if (!input) {
      throw new Error('No search field');
    }
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  it('finds assignees that are not among the first persons', async () => {
    const { fixture, filters } = await create();
    chip().click();
    await settleFixture(fixture);
    expect(listed()).toEqual([['Alex Adams', 'alex@example.test']]);

    search('zoe');
    await vi.waitFor(() => expect(listed()).toEqual([['Zoe Zane']]));
    options()[0].click();
    await settleFixture(fixture);

    expect(filters.value().assignee).toEqual(['zoe']);
    expect(chip().textContent).toContain('Zoe Zane');
  });

  it('names and lists selected persons the others lack', async () => {
    const { fixture, filters } = await create();
    filters.set({ assignee: ['zoe'] });
    await settleFixture(fixture);
    expect(chip().textContent).toContain('Zoe Zane');

    chip().click();
    await settleFixture(fixture);
    expect(listed()).toEqual([
      ['Zoe Zane'],
      ['Alex Adams', 'alex@example.test'],
    ]);

    search('nobody');
    await vi.waitFor(() => expect(listed()).toEqual([]));
    expect(document.querySelector('[role="status"]')?.textContent).toContain(
      'No matches'
    );
    expect(chip().textContent).toContain('Zoe Zane');
  });

  it('says that the persons could not be loaded', async () => {
    const { fixture } = await create(() =>
      throwError(() => new Error('Failed'))
    );
    chip().click();
    await settleFixture(fixture);

    expect(document.querySelector('[role="status"]')?.textContent).toContain(
      'Not loaded'
    );
  });
});
