import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { provideL10n } from '@vuestra/core/l10n';
import { BudgetCategoryDto, BudgetDto } from '@vuestra/finances/api';
import en from '../../../i18n/en.json';
import { BudgetSummary } from './budget-summary';

const category = (
  categoryId: string,
  color: string,
  budgetedSpending: number,
  actualSpending: number
): BudgetCategoryDto => ({
  categoryId,
  name: categoryId,
  color,
  budgetedSpending,
  actualSpending,
  availableToSpend: budgetedSpending - actualSpending,
  subcategories: [],
});

const BUDGET: BudgetDto = {
  month: '2026-10',
  current: true,
  startDate: '2026-10-01',
  endDate: '2026-10-31',
  currency: 'EUR',
  budgetedSpending: 1000,
  actualSpending: 300,
  availableToSpend: 700,
  allocatedSpending: 600,
  availableToAllocate: 400,
  actualIncome: 0,
  categories: [
    category('food', 'rgb(255, 0, 0)', 400, 200),
    category('rent', 'rgb(0, 255, 0)', 200, 100),
  ],
};

describe('BudgetSummary', () => {
  let fixture: ComponentFixture<BudgetSummary>;
  let element: HTMLElement;

  const text = (selector: string) =>
    element.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
  const segments = () =>
    Array.from(
      element.querySelectorAll<SVGPathElement>('.donut-segment'),
      segment => segment.style.fill
    );

  async function render(budget: BudgetDto) {
    fixture.componentRef.setInput('budget', budget);
    await fixture.whenStable();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        BudgetSummary,
        TranslocoTestingModule.forRoot({
          langs: { en: { finances: en } },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [provideL10n({ langToLocaleMapping: { en: 'en-US' } })],
    });
    fixture = TestBed.createComponent(BudgetSummary);
    element = fixture.nativeElement;
  });

  it('shows the allocations and the unallocated rest in the donut', async () => {
    await render(BUDGET);

    expect(segments()).toEqual([
      'rgb(255, 0, 0)',
      'rgb(0, 255, 0)',
      'var(--muted)',
    ]);
  });

  it('shows the actual spending and what is left if nothing is allocated', async () => {
    await render({
      ...BUDGET,
      allocatedSpending: 0,
      availableToAllocate: 1000,
    });

    // 200 + 100 spent, 700 left
    expect(segments()).toEqual([
      'rgb(255, 0, 0)',
      'rgb(0, 255, 0)',
      'var(--muted)',
    ]);
  });

  it('shows what is left to spend in the center', async () => {
    await render(BUDGET);

    expect(text('.center')).toBe('Left to spend €700.00');
  });

  it('shows the overspent amount in the center', async () => {
    await render({ ...BUDGET, actualSpending: 1200, availableToSpend: -200 });

    expect(text('.center')).toBe('Over budget €200.00');
    expect(element.querySelector('.center .text-destructive')).not.toBeNull();
  });

  it('shows the spending without a remaining segment if nothing is planned', async () => {
    await render({
      ...BUDGET,
      budgetedSpending: undefined,
      availableToSpend: undefined,
      allocatedSpending: 0,
      availableToAllocate: undefined,
    });

    expect(text('.center')).toBe('Spent €300.00');
    expect(segments()).toEqual(['rgb(255, 0, 0)', 'rgb(0, 255, 0)']);
  });
});
