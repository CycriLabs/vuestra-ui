import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  ApplyRuleDto,
  RuleApplicationResultDto,
  RuleDto,
  RulesApi,
  SaveRuleDto,
} from '@vuestra/finances/api';
import { map, Observable } from 'rxjs';

export const RULES_KEYS = {
  all: () => ['rules'] as const,
};

@Service()
export class RulesApiService {
  private readonly rb = inject(RequestBuilder);

  read(): Observable<CollectionDto<RuleDto>> {
    return this.rb.get<CollectionDto<RuleDto>>(RulesApi.QUERY_RULES);
  }

  readOne(id: string): Observable<RuleDto> {
    return this.rb.get<RuleDto>(RulesApi.QUERY_RULE, { path: { id } });
  }

  create(payload: ProcessRequestDto<SaveRuleDto>): Observable<RuleDto> {
    return this.rb
      .post<
        ProcessResponseDto<RuleDto>,
        ProcessRequestDto<SaveRuleDto>
      >(RulesApi.COMMAND_RULES, { value: payload })
      .pipe(map(response => response.data));
  }

  /** Replaces the rule including all of its conditions and actions. */
  update(
    id: string,
    payload: ProcessRequestDto<SaveRuleDto>
  ): Observable<RuleDto> {
    return this.rb
      .put<
        ProcessResponseDto<RuleDto>,
        ProcessRequestDto<SaveRuleDto>
      >(RulesApi.COMMAND_RULE, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }

  delete(id: string, payload: ProcessRequestDto<unknown>): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<unknown>>(
      RulesApi.COMMAND_DELETE_RULE,
      { value: payload },
      { path: { id } }
    );
  }

  /** Applies the rule to existing transactions, optionally as dry run. */
  apply(
    id: string,
    payload: ProcessRequestDto<ApplyRuleDto>
  ): Observable<RuleApplicationResultDto> {
    return this.rb
      .post<
        ProcessResponseDto<RuleApplicationResultDto>,
        ProcessRequestDto<ApplyRuleDto>
      >(RulesApi.COMMAND_APPLY_RULE, { value: payload }, { path: { id } })
      .pipe(map(response => response.data));
  }
}
