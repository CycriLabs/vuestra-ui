import { Component, inject, Injector, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@eam-js/components/collection-select';
import { Dialog } from '@eam-js/components/dialog';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { SelectLabelDef, SelectOptionDef } from '@eam-js/components/select';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { SecurityDto } from '@eam-js/finances/api';
import { SecuritiesApiService } from '@eam-js/finances/data-access';
import { truthy } from '@eam-js/utilities/rxjs';
import { of } from 'rxjs';
import { TranslocoDecimalPipe } from '@eam-js/core/l10n';
import { SecurityDialog, SecurityDialogData } from '../security-dialog';
import { SecurityRef } from './trade-model';

const EMPTY_COLLECTION = {
  data: [],
  meta: { count: 0, filterCount: 0, totalCount: 0 },
};

/** Searches the security of a trade or creates a new one. */
@Component({
  selector: 'trade-security-field',
  imports: [
    TranslocoDecimalPipe,
    FormField,
    Button,
    CollectionSelectComponent,
    FormFieldImports,
    Icon,
    SelectLabelDef,
    SelectOptionDef,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-investments'"
      class="grid grid-cols-[1fr_auto] items-start gap-x-2"
    >
      <eamx-form-field>
        <label eamxLabel for="trade-security">{{ t('security') }}</label>
        <eamx-collection-select
          id="trade-security"
          [dataLoader]="loader"
          [formField]="field()"
          [placeholder]="t('select-security')"
        >
          <ng-template eamxSelectLabel let-item>
            {{ item.ticker }} · {{ item.name }}
          </ng-template>
          <ng-template eamxSelectOption let-item>
            <span class="flex flex-col">
              <span class="font-medium">{{ item.ticker }}</span>
              <span class="eamx-text-muted-xs">
                {{ item.name }} · {{ item.currency }}
              </span>
            </span>
          </ng-template>
        </eamx-collection-select>
        @if (held() !== undefined) {
          <eamx-hint>
            {{
              t('held', {
                qty: held() | translocoDecimal: { maximumFractionDigits: 6 },
              })
            }}
          </eamx-hint>
        }
      </eamx-form-field>
      <button
        class="mt-6"
        eamx-button
        type="button"
        variant="outline"
        (click)="create()"
      >
        <eamx-icon>add</eamx-icon>
        {{ t('new-security') }}
      </button>
    </div>
  `,
})
export class TradeSecurityField {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly service = inject(SecuritiesApiService);

  readonly field = input.required<FieldTree<SecurityRef | null>>();
  /** Currency of a new security. */
  readonly currency = input.required<string>();
  /** Quantity held of the selected security, if known. */
  readonly held = input<number>();

  /** Securities matching the search; the API has no paging. */
  protected readonly loader: DataLoader<SecurityDto> = params => {
    if (params.$skip) {
      return of(EMPTY_COLLECTION);
    }
    const filter = (params as { filter?: { value?: string }[] }).filter;
    const search = filter?.[0]?.value;
    return this.service.read(search ? { search } : undefined);
  };

  create() {
    this.dialogService
      .open<SecurityDto | null, SecurityDialogData>(SecurityDialog, {
        data: { currency: this.currency() },
        width: '640px',
        injector: this.injector,
      })
      .closed.pipe(truthy())
      .subscribe(security => this.field()().value.set(security));
  }
}
