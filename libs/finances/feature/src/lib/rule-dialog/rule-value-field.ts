import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { UIFormField } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { AccountOption, TransactionCategory } from '@vuestra/finances/ui';
import { RULE_KINDS, RuleValueKind } from './rule-model';
import { RuleOptions } from './rule-options';

/**
 * Value of a rule condition or action. Depending on the kind it is entered as
 * text or amount, or picked from accounts, categories, merchants, tags or the
 * transaction kinds. Wrapped in a form field, so validation errors are shown
 * below the value.
 */
@Component({
  selector: 'rule-value-field',
  imports: [
    FormField,
    UIFormField,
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
      <vx-form-field>
        @switch (kind()) {
          @case ('text') {
            <input
              type="text"
              vxInput
              [attr.aria-label]="ariaLabel()"
              [formField]="field()"
              [placeholder]="t('text-placeholder')"
            />
          }
          @case ('amount') {
            <input
              inputmode="decimal"
              type="text"
              vxInput
              [attr.aria-label]="ariaLabel()"
              [formField]="field()"
              [placeholder]="t('amount-placeholder')"
            />
          }
          @case ('account') {
            <vx-select
              bindLabel="name"
              bindValue="id"
              [ariaLabel]="ariaLabel()"
              [clearable]="false"
              [formField]="field()"
              [items]="options.accounts()"
              [placeholder]="t('select-account')"
            >
              <ng-template let-item vxSelectLabel>
                <account-option [account]="item" />
              </ng-template>
              <ng-template let-item vxSelectOption>
                <account-option [account]="item" />
              </ng-template>
            </vx-select>
          }
          @case ('category') {
            <vx-select
              bindLabel="name"
              bindValue="id"
              [ariaLabel]="ariaLabel()"
              [clearable]="false"
              [formField]="field()"
              [items]="categories()"
              [placeholder]="t('select-category')"
            >
              <ng-template let-item vxSelectOption>
                <transaction-category [category]="item.category" />
              </ng-template>
            </vx-select>
          }
          @case ('tag') {
            <vx-select
              bindLabel="name"
              bindValue="id"
              [ariaLabel]="ariaLabel()"
              [clearable]="false"
              [formField]="field()"
              [items]="options.tags()"
              [placeholder]="t('select-tag')"
            >
              <ng-template let-item vxSelectOption>
                <span class="flex items-center gap-2">
                  <span
                    class="size-2.5 shrink-0 rounded-full"
                    [style.background-color]="item.color"
                  ></span>
                  {{ item.name }}
                </span>
              </ng-template>
            </vx-select>
          }
          @default {
            <vx-select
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
      </vx-form-field>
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
