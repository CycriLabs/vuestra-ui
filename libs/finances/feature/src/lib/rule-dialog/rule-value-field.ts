import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Input } from '@eam-js/components/input';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@eam-js/components/select';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { AccountOption, TransactionCategory } from '@eam-js/finances/ui';
import { RULE_KINDS, RuleValueKind } from './rule-model';
import { RuleOptions } from './rule-options';

/**
 * Value of a rule condition or action. Depending on the kind it is entered as
 * text or amount, or picked from accounts, categories, merchants, tags or the
 * transaction kinds.
 */
@Component({
  selector: 'rule-value-field',
  imports: [
    FormField,
    Input,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    TranslocoDirective,
    TransactionCategory,
    AccountOption,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-rules'">
      @switch (kind()) {
        @case ('text') {
          <input
            eamxInput
            type="text"
            [attr.aria-label]="ariaLabel()"
            [formField]="field()"
            [placeholder]="t('text-placeholder')"
          />
        }
        @case ('amount') {
          <input
            eamxInput
            inputmode="decimal"
            type="text"
            [attr.aria-label]="ariaLabel()"
            [formField]="field()"
            [placeholder]="t('amount-placeholder')"
          />
        }
        @case ('account') {
          <eamx-select
            bindLabel="name"
            bindValue="id"
            [ariaLabel]="ariaLabel()"
            [clearable]="false"
            [formField]="field()"
            [items]="options.accounts()"
            [placeholder]="t('select-account')"
          >
            <ng-template eamxSelectLabel let-item>
              <account-option [account]="item" />
            </ng-template>
            <ng-template eamxSelectOption let-item>
              <account-option [account]="item" />
            </ng-template>
          </eamx-select>
        }
        @case ('category') {
          <eamx-select
            bindLabel="name"
            bindValue="id"
            [ariaLabel]="ariaLabel()"
            [clearable]="false"
            [formField]="field()"
            [items]="categories()"
            [placeholder]="t('select-category')"
          >
            <ng-template eamxSelectOption let-item>
              <transaction-category [category]="item.category" />
            </ng-template>
          </eamx-select>
        }
        @case ('tag') {
          <eamx-select
            bindLabel="name"
            bindValue="id"
            [ariaLabel]="ariaLabel()"
            [clearable]="false"
            [formField]="field()"
            [items]="options.tags()"
            [placeholder]="t('select-tag')"
          >
            <ng-template eamxSelectOption let-item>
              <span class="flex items-center gap-2">
                <span
                  class="size-2.5 shrink-0 rounded-full"
                  [style.background-color]="item.color"
                ></span>
                {{ item.name }}
              </span>
            </ng-template>
          </eamx-select>
        }
        @default {
          <eamx-select
            bindLabel="name"
            bindValue="id"
            [ariaLabel]="ariaLabel()"
            [clearable]="false"
            [formField]="field()"
            [items]="items()"
            [placeholder]="t('select-' + kind())"
          />
        }
      }
    </ng-container>
  `,
  host: { class: 'block min-w-0' },
})
export class RuleValueField {
  private readonly transloco = inject(TranslocoService);
  protected readonly options = inject(RuleOptions);

  readonly field = input.required<FieldTree<string>>();
  readonly kind = input.required<RuleValueKind>();
  readonly ariaLabel = input<string>();

  /** Categories with their translated name, so search and label work. */
  protected readonly categories = computed(() =>
    this.options.categories().map(category => ({
      id: category.id,
      name: this.options.label('category', category.id),
      category,
    }))
  );

  /** Options of the remaining kinds as `{ id, name }`. */
  protected readonly items = computed(() => {
    switch (this.kind()) {
      case 'merchant':
        return this.options.merchants();
      case 'kind':
        return RULE_KINDS.map(kind => ({
          id: kind,
          name: this.options.label('kind', kind),
        }));
      case 'excluded':
        return ['true', 'false'].map(value => ({
          id: value,
          name: this.transloco.translate(
            `finances.sec-rules.excluded-options.${value}`
          ),
        }));
      default:
        return [];
    }
  });
}
