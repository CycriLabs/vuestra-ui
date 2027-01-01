import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  expectRequest,
  provideHttpTesting,
  settleFixture,
} from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { PersonSummaryDto } from '@vuestra/persons/api';
import { PersonPicker } from './person-picker';

const COLLEAGUE: PersonSummaryDto = {
  id: 'colleague',
  firstName: 'Alex',
  lastName: 'Example',
  email: 'alex@example.test',
};
const OTHER: PersonSummaryDto = {
  id: 'other',
  firstName: 'Alex',
  lastName: 'Example',
};

// jsdom lacks the popover API, without which the CDK skips inline overlays.
HTMLElement.prototype.showPopover ??= () => undefined;
HTMLElement.prototype.hidePopover ??= () => undefined;
Element.prototype.scrollIntoView ??= () => undefined;

describe('PersonPicker', () => {
  async function create() {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
      providers: [provideHttpTesting()],
    });
    const fixture = TestBed.createComponent(PersonPicker);
    fixture.componentRef.setInput('placeholder', 'Pick somebody');
    const selected = vi.fn();
    fixture.componentInstance.selected.subscribe(selected);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    element.querySelector('button')?.click();
    await fixture.whenStable();
    const select = element.querySelector<HTMLElement>('[ngCombobox]');
    expect(select?.textContent).toContain('Pick somebody');
    select?.click();
    await fixture.whenStable();
    return { fixture, selected };
  }

  /** Answers the next request for persons and returns its parameters. */
  async function answer(persons: PersonSummaryDto[]) {
    const test = await expectRequest(r => r.url.endsWith('/query/persons'));
    const count = persons.length;
    test.flush({
      data: persons,
      meta: { count, filterCount: count, totalCount: count },
    });
    return new URL(test.request.urlWithParams).searchParams;
  }

  function options() {
    return Array.from(
      document.querySelectorAll<HTMLElement>('[role="option"]')
    );
  }

  /** Name and email of the listed persons. */
  function listed() {
    return options().map(option =>
      Array.from(option.querySelectorAll('.block')).map(line =>
        line.textContent?.trim()
      )
    );
  }

  it('lists persons by name, with the email if there is one', async () => {
    const { fixture, selected } = await create();

    const params = await answer([COLLEAGUE, OTHER]);
    await settleFixture(fixture);

    expect(params.has('$sort')).toBe(false);
    expect(params.has('search')).toBe(false);
    expect(listed()).toEqual([
      ['Alex Example', 'alex@example.test'],
      ['Alex Example'],
    ]);

    options()[1].click();
    await fixture.whenStable();
    expect(selected).toHaveBeenCalledExactlyOnceWith(OTHER);
  });

  it('searches the names in the backend', async () => {
    const { fixture } = await create();
    await answer([COLLEAGUE]);
    await settleFixture(fixture);

    const input = document.querySelector<HTMLInputElement>(
      '[role="dialog"] input'
    );
    if (!input) {
      throw new Error('No search field');
    }
    input.value = 'alex ex';
    input.dispatchEvent(new Event('input'));
    const params = await answer([OTHER]);
    await settleFixture(fixture);

    expect(params.get('search')).toBe('alex ex');
    expect(params.has('filter')).toBe(false);
    expect(listed()).toEqual([['Alex Example']]);
    TestBed.inject(HttpTestingController).verify();
  });
});
