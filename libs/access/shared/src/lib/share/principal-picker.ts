import {
  afterNextRender,
  Component,
  inject,
  Injector,
  input,
  output,
  viewChild,
} from '@angular/core';
import { PrincipalDto, PrincipalType } from '@vuestra/access/api';
import { AccessApiService } from '@vuestra/access/data-access';
import {
  CollectionSelectComponent,
  DataLoader,
} from '@vuestra/components/collection-select';
import { SelectOptionDef } from '@vuestra/components/select';
import { map, of } from 'rxjs';
import { PrincipalLabel } from './principal-label';
import { isSamePrincipal } from './share-draft';

/**
 * Searches persons and organizations to share with: colleagues and the user's
 * active organizations by name, anyone else only by exact email. Emits the
 * picked one and is empty again afterwards. With `type`, only persons or only
 * organizations are offered.
 */
@Component({
  selector: 'principal-picker',
  imports: [CollectionSelectComponent, PrincipalLabel, SelectOptionDef],
  template: `
    <vx-collection-select
      [dataLoader]="loader"
      [id]="id()"
      [placeholder]="placeholder()"
      [showClear]="false"
      (selectedItems)="onPick($event)"
    >
      <ng-template let-principal vxSelectOption>
        <principal-label [principal]="principal" />
      </ng-template>
    </vx-collection-select>
  `,
  host: { class: 'block', '[attr.id]': 'null' },
})
export class PrincipalPicker {
  readonly id = input<string>();
  readonly placeholder = input('');
  readonly type = input<PrincipalType>();
  /** Offered in addition to the search results, e.g. the current person. */
  readonly extra = input<PrincipalDto | null>(null);
  /** Not offered, e.g. those that have access already. */
  readonly exclude = input<readonly PrincipalDto[]>([]);

  readonly picked = output<PrincipalDto>();

  private readonly client = inject(AccessApiService);
  private readonly injector = inject(Injector);
  private readonly select = viewChild.required<
    CollectionSelectComponent<PrincipalDto>
  >(CollectionSelectComponent);

  protected readonly loader: DataLoader<PrincipalDto> = ({ $skip, filter }) => {
    const search = String(filter?.[0]?.value ?? '').trim();
    // all matches are in the first page
    return $skip
      ? of({ data: [], meta: { count: 0, filterCount: 0, totalCount: 0 } })
      : this.client.principals(search).pipe(
          map(result => ({
            ...result,
            data: this.offered(result.data, search),
          }))
        );
  };

  protected onPick(principal: PrincipalDto | null) {
    if (!principal) {
      return;
    }
    this.picked.emit(principal);
    // once the select has rendered the value, else it would keep it
    afterNextRender(() => this.select().value.set(null), {
      injector: this.injector,
    });
  }

  private offered(found: PrincipalDto[], search: string): PrincipalDto[] {
    const extra = this.extra();
    const matches =
      extra &&
      !found.some(principal => isSamePrincipal(principal, extra)) &&
      `${extra.name} ${extra.email}`
        .toLowerCase()
        .includes(search.toLowerCase());
    return (matches ? [extra, ...found] : found).filter(
      principal =>
        (!this.type() || principal.type === this.type()) &&
        !this.exclude().some(excluded => isSamePrincipal(excluded, principal))
    );
  }
}
