import { computed, inject } from '@angular/core';
import { createPayload } from '@vuestra/backend/api';
import { ToastService } from '@vuestra/components/toast';
import {
  ApiError,
  injectMutation,
  injectQuery,
  QueryClient,
} from '@vuestra/core/http';
import { TranslocoService } from '@vuestra/core/i18n';
import { RuleDto } from '@vuestra/finances/api';
import { RULES_KEYS, RulesApiService } from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { toSaveRuleFromDto } from '../../rule-dialog';

export class RulesStore {
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);
  private readonly queryClient = inject(QueryClient);
  private readonly service = inject(RulesApiService);

  readonly rules = injectQuery(() => ({
    queryKey: RULES_KEYS.all(),
    queryFn: () => lastValueFrom(this.service.read()),
  }));

  readonly entities = computed(() =>
    [...(this.rules.data()?.data ?? [])].sort((a, b) =>
      a.name.localeCompare(b.name)
    )
  );
  readonly error = computed(() => this.rules.error()?.message || null);

  readonly activeMutation = injectMutation(() => ({
    mutationFn: ({ rule, active }: { rule: RuleDto; active: boolean }) =>
      lastValueFrom(
        this.service.update(
          rule.id,
          createPayload(toSaveRuleFromDto(rule, { active }))
        )
      ),
    onSettled: () => this.reload(),
    onError: (error: ApiError) => this.showError(error),
  }));
  readonly deleteMutation = injectMutation(() => ({
    mutationFn: (rule: RuleDto) =>
      lastValueFrom(this.service.delete(rule.id, createPayload<unknown>({}))),
    onSuccess: () => this.reload(),
    onError: (error: ApiError) => this.showError(error),
  }));

  reload() {
    this.queryClient.invalidateQueries({ queryKey: RULES_KEYS.all() });
  }

  private showError(error: ApiError) {
    this.toastService.error({
      title: this.transloco.translate('finances.errors.update-rule'),
      message: error.message,
    });
  }
}
