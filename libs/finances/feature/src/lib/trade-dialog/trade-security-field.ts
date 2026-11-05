import { Component, inject, Injector, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { Dialog } from '@vuestra/components/dialog';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { SelectLabelDef, SelectOptionDef } from '@vuestra/components/select';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { SecurityDto } from '@vuestra/finances/api';
import { SecuritiesApiService } from '@vuestra/finances/data-access';
import { SecurityAvatar } from '@vuestra/finances/ui';
import { truthy } from '@vuestra/utilities/rxjs';
import { of } from 'rxjs';
import { TranslocoDecimalPipe } from '@vuestra/core/l10n';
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
    SecurityAvatar,
    SelectLabelDef,
    SelectOptionDef,
    TranslocoDirective,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'finances.sec-investments'"
      class="grid grid-cols-[1fr_auto] items-start gap-x-2"
    >
      <vx-form-field>
        <label for="trade-security" vxLabel>{{ t('security') }}</label>
        <vx-collection-select
          id="trade-security"
          [dataLoader]="loader"
          [formField]="field()"
          [placeholder]="t('select-security')"
        >
          <ng-template let-item vxSelectLabel>
            {{ item.ticker }} · {{ item.name }}
          </ng-template>
          <ng-template let-item vxSelectOption>
            <span class="flex items-center gap-2">
              <security-avatar
                size="s"
                [hasIcon]="item.hasIcon"
                [name]="item.name"
                [securityId]="item.id"
                [ticker]="item.ticker"
              />
              <span class="flex flex-col">
                <span class="font-medium">{{ item.ticker }}</span>
                <span class="text-muted-foreground text-xs">
                  {{ item.name }} · {{ item.currency }}
                </span>
              </span>
            </span>
          </ng-template>
        </vx-collection-select>
        @if (held() !== undefined) {
          <vx-hint>
            {{
              t('held', {
                qty: held() | translocoDecimal: { maximumFractionDigits: 6 },
              })
            }}
          </vx-hint>
        }
      </vx-form-field>
      <button
        class="mt-6"
        type="button"
        variant="outline"
        vx-button
        (click)="create()"
      >
        <vx-icon>add</vx-icon>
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
