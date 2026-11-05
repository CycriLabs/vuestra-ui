import { inject, Service } from '@angular/core';
import { ProcessRequestDto, ProcessResponseDto } from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  BudgetDto,
  BudgetsApi,
  BudgetSuggestionsDto,
  UpdateBudgetCategoryDto,
  UpdateBudgetDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const BUDGETS_KEYS = {
  all: () => ['budgets'] as const,
  month: (month: string) => [...BUDGETS_KEYS.all(), month] as const,
  suggestions: (month: string) =>
    [...BUDGETS_KEYS.month(month), 'suggestions'] as const,
};

/**
 * Budgets are addressed by month (`YYYY-MM`) and created on first access.
 */
@Service()
export class BudgetsApiService {
  private readonly rb = inject(RequestBuilder);

  readOne(month: string): Observable<BudgetDto> {
    return this.rb.get<BudgetDto>(BudgetsApi.QUERY_BUDGET, {
      path: { month },
    });
  }

  readSuggestions(month: string): Observable<BudgetSuggestionsDto> {
    return this.rb.get<BudgetSuggestionsDto>(
      BudgetsApi.QUERY_BUDGET_SUGGESTIONS,
      { path: { month } }
    );
  }

  update(
    month: string,
    payload: ProcessRequestDto<UpdateBudgetDto>
  ): Observable<BudgetDto> {
    return this.rb
      .patch<
        ProcessResponseDto<BudgetDto>,
        ProcessRequestDto<UpdateBudgetDto>
      >(BudgetsApi.COMMAND_BUDGET, { value: payload }, { path: { month } })
      .pipe(map(response => response.data));
  }

  updateCategory(
    month: string,
    categoryId: string,
    payload: ProcessRequestDto<UpdateBudgetCategoryDto>
  ): Observable<BudgetDto> {
    return this.rb
      .patch<
        ProcessResponseDto<BudgetDto>,
        ProcessRequestDto<UpdateBudgetCategoryDto>
      >(BudgetsApi.COMMAND_BUDGET_CATEGORY, { value: payload }, { path: { month, categoryId } })
      .pipe(map(response => response.data));
  }
}
