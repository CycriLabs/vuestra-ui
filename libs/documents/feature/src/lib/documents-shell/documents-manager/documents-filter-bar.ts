import { Component, computed, inject } from '@angular/core';
import { Button } from '@eam-js/components/button';
import { FormFieldImports } from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { Select } from '@eam-js/components/select';
import { Tag } from '@eam-js/components/tag';
import { Tooltip } from '@eam-js/components/tooltip';
import {
  translateObjectSignal,
  translateSignal,
  TranslocoDirective,
} from '@eam-js/core/i18n';
import { DOCUMENT_TYPES, DocumentType } from '@eam-js/documents/api';
import { FILE_KINDS, FileKind } from '../../model/document-meta';
import {
  DocumentsDisplay,
  DocumentsSort,
  parseSort,
  UNCLASSIFIED,
} from '../../model/documents-params';
import { DocumentsStore } from './documents.store';

const SORTS: { key: string; value: string }[] = [
  { key: 'newest', value: 'created,desc' },
  { key: 'oldest', value: 'created,asc' },
  { key: 'updated', value: 'updated,desc' },
  { key: 'name-asc', value: 'displayName,asc' },
  { key: 'name-desc', value: 'displayName,desc' },
  { key: 'largest', value: 'size,desc' },
  { key: 'smallest', value: 'size,asc' },
  { key: 'type', value: 'documentType,asc' },
];

/**
 * Filters of the documents list: search, document type, kind of file and
 * the active tag; plus the order and whether to show a list or a grid.
 */
@Component({
  selector: 'documents-filter-bar',
  imports: [
    TranslocoDirective,
    Button,
    FormFieldImports,
    Icon,
    Input,
    Select,
    Tag,
    Tooltip,
  ],
  template: `
    <div
      *transloco="let t; prefix: 'documents.filter'"
      class="flex flex-wrap items-end gap-3"
      role="search"
      [attr.aria-label]="t('label')"
    >
      <vx-form-field class="w-64">
        <label for="documents-search" vxLabel>{{ t('search') }}</label>
        <input
          id="documents-search"
          type="search"
          vxInput
          [placeholder]="t('search-placeholder')"
          [value]="store.searchInput()"
          (input)="onSearch($event)"
        />
      </vx-form-field>

      <vx-form-field class="w-48">
        <label for="documents-type" vxLabel>{{ t('type') }}</label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="documents-type"
          [items]="typeOptions()"
          [placeholder]="t('all-types')"
          [value]="params.type()"
          (valueChange)="params.setType($any($event))"
        />
      </vx-form-field>

      <vx-form-field class="w-40">
        <label for="documents-kind" vxLabel>{{ t('kind') }}</label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="documents-kind"
          [items]="kindOptions()"
          [placeholder]="t('all-kinds')"
          [searchable]="false"
          [value]="params.kind()"
          (valueChange)="params.setKind($any($event))"
        />
      </vx-form-field>

      <vx-form-field class="w-48">
        <label for="documents-sort" vxLabel>{{ t('sort') }}</label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="documents-sort"
          [clearable]="false"
          [disabled]="params.view() === 'recent'"
          [items]="sortOptions()"
          [searchable]="false"
          [value]="sortValue()"
          (valueChange)="onSort($any($event))"
        />
      </vx-form-field>

      @if (params.tag(); as tag) {
        <vx-tag
          class="mb-2"
          removable
          [removeLabel]="t('remove-tag', { tag })"
          [selected]="true"
          (removed)="params.setTag(null)"
        >
          #{{ tag }}
        </vx-tag>
      }

      @if (params.hasFilters()) {
        <button
          class="mb-0.5"
          variant="link"
          vx-button
          (click)="store.clearFilters()"
        >
          <vx-icon>filter_list_off</vx-icon> {{ t('clear') }}
        </button>
      }

      <div
        class="mb-0.5 ml-auto flex gap-1"
        role="group"
        [attr.aria-label]="t('display')"
      >
        @for (option of displays; track option.value) {
          <button
            size="icon"
            vx-button
            [attr.aria-label]="t(option.value)"
            [attr.aria-pressed]="params.display() === option.value"
            [variant]="params.display() === option.value ? 'secondary' : 'none'"
            [vxTooltip]="t(option.value)"
            (click)="params.setDisplay(option.value)"
          >
            <vx-icon>{{ option.icon }}</vx-icon>
          </button>
        }
      </div>
    </div>
  `,
})
export class DocumentsFilterBar {
  protected readonly store = inject(DocumentsStore);
  protected readonly params = this.store.params;

  protected readonly displays: { value: DocumentsDisplay; icon: string }[] = [
    { value: 'list', icon: 'view_list' },
    { value: 'grid', icon: 'grid_view' },
  ];

  private readonly typeLabels = translateObjectSignal('types');
  private readonly unclassified = translateSignal('filter.unclassified');
  private readonly kindLabels = translateObjectSignal('kinds');
  private readonly sortLabels = translateObjectSignal('filter.sorts');

  protected readonly typeOptions = computed(() => [
    ...DOCUMENT_TYPES.map((type: DocumentType) => ({
      value: type as string,
      label: this.typeLabels()[type] ?? type,
    })),
    { value: UNCLASSIFIED, label: this.unclassified() },
  ]);
  protected readonly kindOptions = computed(() =>
    (Object.keys(FILE_KINDS) as FileKind[]).map(kind => ({
      value: kind,
      label: this.kindLabels()[kind] ?? kind,
    }))
  );
  protected readonly sortOptions = computed(() =>
    SORTS.map(sort => ({
      value: sort.value,
      label: this.sortLabels()[sort.key] ?? sort.key,
    }))
  );
  protected readonly sortValue = computed(() => {
    const sort = this.params.sort();
    return `${sort.field},${sort.direction}`;
  });

  protected onSearch(event: Event) {
    this.store.searchInput.set((event.target as HTMLInputElement).value);
  }

  protected onSort(value: string | null) {
    this.params.setSort(parseSort(value) as DocumentsSort | null);
  }
}
