import { Component, input } from '@angular/core';
import { BatchJobParameter } from '@vuestra/batches/api';
import {
  CellDef,
  DataTable,
  TableColumn,
  templateColumn,
} from '@vuestra/components/table';
import { Tag } from '@vuestra/components/tag';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { isEmptyPropertyValue } from '@vuestra/properties/api';
import {
  isNumericProperty,
  isOptionsProperty,
  isTextProperty,
} from '@vuestra/properties/shared';

const I18N = 'batches.sec-job-detail';

/** A constraint of a parameter as translation key and parameters. */
interface Constraint {
  key: string;
  params: Record<string, unknown>;
}

/** The parameter definitions of a job with their constraints. */
@Component({
  selector: 'batch-job-parameters',
  imports: [CellDef, DataTable, Tag, TranslocoDirective],
  template: `
    <ng-container *transloco="let g">
      <vx-data-table
        *transloco="let t; prefix: 'batches.sec-job-detail'"
        [columns]="columns"
        [data]="parameters()"
        [emptyLabel]="I18N + '.no-parameters'"
        [paginate]="false"
        [rowId]="rowId"
      >
        <ng-template let-parameter vxCellDef="parameter">
          <div class="flex min-w-0 flex-col">
            <span class="font-medium">
              {{ parameter.name }}
              @if (parameter.required) {
                <span
                  class="text-destructive"
                  [attr.aria-label]="t('required')"
                >
                  *
                </span>
              }
            </span>
            <code class="text-muted-foreground text-xs">{{
              parameter.key
            }}</code>
            @if (parameter.description) {
              <span class="text-muted-foreground text-xs">
                {{ parameter.description }}
              </span>
            }
          </div>
        </ng-template>

        <ng-template let-parameter vxCellDef="type">
          {{ g('properties.types.' + parameter.type) }}
        </ng-template>

        <ng-template let-parameter vxCellDef="defaultValue">
          @let value = defaultValue(parameter);
          @if (value) {
            @if (parameter.type === 'CHECKBOX') {
              {{ g('properties.' + value) }}
            } @else {
              <code class="text-xs">{{ value }}</code>
            }
          } @else {
            <span class="text-muted-foreground">–</span>
          }
        </ng-template>

        <ng-template let-parameter vxCellDef="constraints">
          <ul class="flex flex-col gap-0.5 text-xs">
            @for (constraint of constraints(parameter); track constraint.key) {
              <li>{{ t(constraint.key, constraint.params) }}</li>
            }
            @if (parameter.pattern) {
              <li>
                {{ t('constraint-pattern') }}
                <code>{{ parameter.pattern }}</code>
              </li>
            }
          </ul>
        </ng-template>

        <ng-template let-parameter vxCellDef="changeable">
          <div class="flex flex-wrap gap-1">
            @if (parameter.manuallyChangeable) {
              <vx-tag prependIcon="play_arrow">{{
                t('manually-changeable')
              }}</vx-tag>
            }
            @if (parameter.schedulable) {
              <vx-tag prependIcon="event_repeat">{{ t('schedulable') }}</vx-tag>
            }
            @if (!parameter.manuallyChangeable && !parameter.schedulable) {
              <span class="text-muted-foreground text-xs">
                {{ t('default-only') }}
              </span>
            }
          </div>
        </ng-template>
      </vx-data-table>
    </ng-container>
  `,
  host: { class: 'block' },
})
export class BatchJobParameters {
  readonly parameters = input.required<BatchJobParameter[]>();

  protected readonly I18N = I18N;

  protected readonly columns: TableColumn<BatchJobParameter>[] = [
    templateColumn<BatchJobParameter>('parameter', `${I18N}.parameter`),
    templateColumn<BatchJobParameter>('type', `${I18N}.type`),
    templateColumn<BatchJobParameter>('defaultValue', `${I18N}.default-value`),
    templateColumn<BatchJobParameter>('constraints', `${I18N}.constraints`),
    templateColumn<BatchJobParameter>('changeable', `${I18N}.changeable`),
  ];

  protected readonly rowId = (parameter: BatchJobParameter) => parameter.key;

  /**
   * The default value as text: `yes`/`no` for checkboxes (a key of the
   * properties translations), option labels for selections and the unit after
   * numbers; empty without default.
   */
  protected defaultValue(parameter: BatchJobParameter): string {
    const value = parameter.defaultValue;
    if (isEmptyPropertyValue(value)) {
      return '';
    }
    if (parameter.type === 'CHECKBOX') {
      return value === true ? 'yes' : 'no';
    }
    if (isOptionsProperty(parameter)) {
      const selected = Array.isArray(value) ? value : [value];
      return parameter.options
        .filter(option => selected.includes(option.value))
        .map(option => option.label)
        .join(', ');
    }
    if (isNumericProperty(parameter) && parameter.unit) {
      return `${value} ${parameter.unit}`;
    }
    return Array.isArray(value) ? value.join(', ') : String(value);
  }

  protected constraints(parameter: BatchJobParameter): Constraint[] {
    const constraints: Constraint[] = [];
    if (isNumericProperty(parameter)) {
      if (parameter.min !== undefined && parameter.min !== null) {
        constraints.push({
          key: 'constraint-min',
          params: { value: parameter.min },
        });
      }
      if (parameter.max !== undefined && parameter.max !== null) {
        constraints.push({
          key: 'constraint-max',
          params: { value: parameter.max },
        });
      }
    }
    if (isTextProperty(parameter) && parameter.maxLength) {
      constraints.push({
        key: 'constraint-max-length',
        params: { value: parameter.maxLength },
      });
    }
    if (isOptionsProperty(parameter) && parameter.options.length > 0) {
      constraints.push({
        key: 'constraint-allowed-values',
        params: {
          values: parameter.options.map(option => option.label).join(', '),
        },
      });
    }
    return constraints;
  }
}
