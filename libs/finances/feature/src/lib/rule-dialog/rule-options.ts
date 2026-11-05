import { computed, inject } from '@angular/core';
import { injectQuery } from '@vuestra/core/http';
import { translateObjectSignal, TranslocoService } from '@vuestra/core/i18n';
import {
  ACCOUNTS_KEYS,
  AccountsApiService,
  CATEGORIES_KEYS,
  CategoriesApiService,
  MERCHANTS_KEYS,
  MerchantsApiService,
  TAGS_KEYS,
  TagsApiService,
} from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { RuleValueKind } from './rule-model';

/**
 * Accounts, categories, merchants and tags rules refer to by ID. Provided by
 * the page, so the rule dialogs share the queries and the translations.
 */
export class RuleOptions {
  private readonly transloco = inject(TranslocoService);
  private readonly categoryTranslations = translateObjectSignal('category');
  private readonly accountsService = inject(AccountsApiService);
  private readonly categoriesService = inject(CategoriesApiService);
  private readonly merchantsService = inject(MerchantsApiService);
  private readonly tagsService = inject(TagsApiService);

  private readonly accountsQuery = injectQuery(() => ({
    queryKey: ACCOUNTS_KEYS.all(),
    queryFn: () => lastValueFrom(this.accountsService.read()),
  }));
  private readonly categoriesQuery = injectQuery(() => ({
    queryKey: CATEGORIES_KEYS.all(),
    queryFn: () => lastValueFrom(this.categoriesService.read()),
  }));
  private readonly merchantsQuery = injectQuery(() => ({
    queryKey: MERCHANTS_KEYS.all(),
    queryFn: () => lastValueFrom(this.merchantsService.read()),
  }));
  private readonly tagsQuery = injectQuery(() => ({
    queryKey: TAGS_KEYS.all(),
    queryFn: () => lastValueFrom(this.tagsService.read()),
  }));

  readonly accounts = computed(() => this.accountsQuery.data()?.data ?? []);
  readonly categories = computed(() => this.categoriesQuery.data()?.data ?? []);
  readonly merchants = computed(() => this.merchantsQuery.data()?.data ?? []);
  readonly tags = computed(() => this.tagsQuery.data()?.data ?? []);

  private readonly names = computed(() => {
    const names = new Map<string, string>();
    for (const entity of [
      ...this.accounts(),
      ...this.categories().map(category => ({
        id: category.id,
        name: this.categoryTranslations()[category.name] || category.name,
      })),
      ...this.merchants(),
      ...this.tags(),
    ]) {
      names.set(entity.id, entity.name);
    }
    return names;
  });

  /** Readable value of a condition or action, e.g. the name of a category. */
  readonly label = (kind: RuleValueKind, value: string): string => {
    switch (kind) {
      case 'text':
      case 'amount':
      case 'excluded':
        return value;
      case 'kind':
        return this.transloco.translate(`finances.sec-rules.kinds.${value}`);
      default:
        return this.names().get(value) ?? '?';
    }
  };
}
