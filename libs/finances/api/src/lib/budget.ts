export interface BudgetSubcategoryDto {
  categoryId: string;
  name: string;
  actualSpending: number;
}

export interface BudgetCategoryDto {
  categoryId: string;
  name: string;
  color: string;
  budgetedSpending: number;
  actualSpending: number;
  availableToSpend: number;
  subcategories: BudgetSubcategoryDto[];
}

/**
 * Monthly budget. Planned amounts and the figures derived from them are
 * missing as long as nothing was planned for the month.
 */
export interface BudgetDto {
  /** Missing if nothing was planned for the month yet. */
  id?: string;
  /** Formatted as `YYYY-MM`. */
  month: string;
  previousMonth?: string;
  nextMonth?: string;
  current: boolean;
  startDate: string;
  endDate: string;
  currency: string;
  budgetedSpending?: number;
  actualSpending: number;
  availableToSpend?: number;
  allocatedSpending: number;
  availableToAllocate?: number;
  expectedIncome?: number;
  actualIncome: number;
  remainingExpectedIncome?: number;
  categories: BudgetCategoryDto[];
}

export interface UpdateBudgetDto {
  budgetedSpending?: number;
  expectedIncome?: number;
}

export interface UpdateBudgetCategoryDto {
  budgetedSpending: number;
}

export interface BudgetSuggestionDto {
  categoryId?: string;
  name?: string;
  /** Number of complete months with data. */
  months: number;
  average3Months?: number;
  median3Months?: number;
  average6Months?: number;
  median6Months?: number;
  average12Months?: number;
  median12Months?: number;
}

export interface BudgetSuggestionsDto {
  month: string;
  currency: string;
  income: BudgetSuggestionDto;
  spending: BudgetSuggestionDto;
  categories: BudgetSuggestionDto[];
}
