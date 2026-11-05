import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormValueControl } from '@angular/forms/signals';
import { FormFieldControl } from '@vuestra/components/form-field';
import { Select, SelectOptionDef } from '@vuestra/components/select';
import { TranslocoService } from '@vuestra/core/i18n';
import { currencyOptions } from './currency-options';

/**
 * Searchable select of the ISO 4217 currencies, showing code and localized
 * name (e.g. "EUR – Euro"). The value is the currency code.
 */
@Component({
  selector: 'currency-select',
  imports: [Select, SelectOptionDef],
  template: `
    <vx-select
      bindLabel="label"
      bindValue="code"
      [ariaLabel]="ariaLabel()"
      [clearable]="clearable()"
      [disabled]="disabled()"
      [forceInvalid]="errorState()"
      [id]="id()"
      [items]="options()"
      [placeholder]="placeholder()"
      [readonly]="readonly()"
      [value]="value() || null"
      (touch)="touch.emit()"
      (valueChange)="value.set($event ?? '')"
    >
      <ng-template let-item vxSelectOption>
        <span class="flex min-w-0 items-center gap-2">
          <span class="w-9 shrink-0 font-medium">{{ item.code }}</span>
          <span class="text-muted-foreground truncate">{{ item.name }}</span>
        </span>
      </ng-template>
    </vx-select>
  `,
  providers: [{ provide: FormFieldControl, useExisting: CurrencySelect }],
  host: { class: 'block', '[attr.id]': 'null' },
})
export class CurrencySelect
  extends FormFieldControl
  implements FormValueControl<string>
{
  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  readonly value = model('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Allows to clear the value, e.g. of an optional filter. */
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly placeholder = input('');
  readonly id = input<string>();
  /** Names the select for assistive technology, e.g. as its label does. */
  readonly ariaLabel = input<string>();
  readonly touch = output<void>();

  private readonly select = viewChild.required(Select);

  protected readonly options = computed(() => currencyOptions(this.lang()));

  focus(options?: FocusOptions) {
    this.select().focus(options);
  }
}
