import { Component, computed, inject, input, model } from '@angular/core';
import { Permission, PrincipalDto, Visibility } from '@vuestra/access/api';
import { ACCESS_KEYS, AccessApiService } from '@vuestra/access/data-access';
import { FormFieldImports } from '@vuestra/components/form-field';
import {
  Select,
  SelectLabelDef,
  SelectOptionDef,
} from '@vuestra/components/select';
import { injectQuery } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { lastValueFrom } from 'rxjs';
import { provideAccessI18nScope } from '../i18n';
import { VisibilitySelect } from './visibility-select';

/** Value of the option for the current person. */
const ME = 'me';

/**
 * Owner and visibility of an entity that is created: owned by the current
 * person or one of their active organizations.
 *
 * @example
 * <new-entity-access
 *   organizationPermission="WRITE"
 *   [(organizationId)]="organizationId"
 *   [(visibility)]="visibility"
 * />
 */
@Component({
  selector: 'new-entity-access',
  imports: [
    TranslocoDirective,
    FormFieldImports,
    Select,
    SelectLabelDef,
    SelectOptionDef,
    VisibilitySelect,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'access'">
      <vx-form-field>
        <label for="new-entity-owner" vxLabel>
          {{ t('newEntity.owner') }}
        </label>
        <vx-select
          bindLabel="name"
          bindValue="id"
          id="new-entity-owner"
          [clearable]="false"
          [items]="owners()"
          [searchable]="false"
          [value]="organizationId() ?? me"
          (selectedItems)="onOwner($event)"
        >
          <ng-template let-owner vxSelectLabel>
            {{ owner.name ?? t('me') }}
          </ng-template>
          <ng-template let-owner vxSelectOption>
            {{ owner.name ?? t('me') }}
          </ng-template>
        </vx-select>
        @if (organizationId()) {
          <vx-hint>
            {{
              t(
                organizationPermission() === 'READ'
                  ? 'newEntity.organizationRead'
                  : 'newEntity.organizationWrite'
              )
            }}
          </vx-hint>
        }
      </vx-form-field>

      <visibility-select
        id="new-entity-visibility"
        [(visibility)]="visibility"
      />
    </ng-container>
  `,
  providers: [provideAccessI18nScope()],
  host: { class: 'flex flex-col gap-2' },
})
export class NewEntityAccess {
  /** The owning organization; `null` for the current person. */
  readonly organizationId = model<string | null>(null);
  readonly visibility = model<Visibility>('PRIVATE');
  /** What the employees of an owning organization may do by default. */
  readonly organizationPermission =
    input.required<Extract<Permission, 'READ' | 'WRITE'>>();

  private readonly client = inject(AccessApiService);

  protected readonly me = ME;

  private readonly principalsQuery = injectQuery(() => ({
    queryKey: ACCESS_KEYS.principals(''),
    queryFn: () => lastValueFrom(this.client.principals()),
  }));
  protected readonly owners = computed<Partial<PrincipalDto>[]>(() => [
    { id: ME },
    ...(this.principalsQuery.data()?.data ?? []).filter(
      principal => principal.type === 'ORGANIZATION'
    ),
  ]);

  protected onOwner(owner: unknown) {
    const { id } = owner as PrincipalDto;
    this.organizationId.set(id === ME ? null : id);
  }
}
