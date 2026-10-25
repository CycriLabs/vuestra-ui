import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { YearNavigator } from './year-navigator';

const CURRENT_YEAR = new Date().getFullYear();

describe('YearNavigator', () => {
  let fixture: ComponentFixture<YearNavigator>;
  let emitted: number[];

  const button = (name: string): HTMLButtonElement =>
    fixture.nativeElement.querySelector(`[data-test="${name}"]`);

  async function create(
    year: number,
    min: number | null = null,
    max: number | null = null
  ) {
    TestBed.configureTestingModule({
      imports: [
        YearNavigator,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              finances: {
                'year-navigator': {
                  previous: 'Previous year',
                  next: 'Next year',
                  'current-year': 'Current year',
                },
              },
            },
          },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
          preloadLangs: true,
        }),
      ],
    });
    fixture = TestBed.createComponent(YearNavigator);
    fixture.componentRef.setInput('year', year);
    fixture.componentRef.setInput('min', min);
    fixture.componentRef.setInput('max', max);
    emitted = [];
    fixture.componentInstance.yearChange.subscribe(year => emitted.push(year));
    await fixture.whenStable();
  }

  it('shows the year and the labels', async () => {
    await create(2025);

    expect(
      fixture.nativeElement.querySelector('[data-test="year"]').textContent
    ).toContain('2025');
    expect(button('previous').getAttribute('aria-label')).toBe('Previous year');
    expect(button('next').getAttribute('aria-label')).toBe('Next year');
    expect(button('current').textContent).toContain('Current year');
  });

  it('emits the previous and the next year', async () => {
    await create(2025);

    button('previous').click();
    button('next').click();

    expect(emitted).toEqual([2024, 2026]);
  });

  it('disables the buttons outside of the range', async () => {
    await create(2025, 2025, 2025);

    expect(button('previous').disabled).toBe(true);
    expect(button('next').disabled).toBe(true);
  });

  it('enables the buttons within the range', async () => {
    await create(2025, 2024, 2026);

    expect(button('previous').disabled).toBe(false);
    expect(button('next').disabled).toBe(false);
  });

  it('jumps to the current year', async () => {
    await create(CURRENT_YEAR - 2);

    button('current').click();

    expect(emitted).toEqual([CURRENT_YEAR]);
  });

  it('disables the current year button in the current year', async () => {
    await create(CURRENT_YEAR);

    expect(button('current').disabled).toBe(true);
  });

  it('disables the current year button if it is out of range', async () => {
    await create(CURRENT_YEAR - 5, CURRENT_YEAR - 6, CURRENT_YEAR - 4);

    expect(button('current').disabled).toBe(true);
  });
});
