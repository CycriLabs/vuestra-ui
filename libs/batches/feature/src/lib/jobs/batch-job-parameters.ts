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

const I18N = 'batches.sec-job-detail';

/** The parameter definitions of a job with their constraints. */
@Component({
  selector: 'batch-job-parameters',
  imports: [CellDef, DataTable, Tag, TranslocoDirective],
  template: `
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
            {{ parameter.label }}
            @if (parameter.required) {
              <span class="text-destructive" [attr.aria-label]="t('required')">
                *
              </span>
            }
          </span>
          <code class="text-muted-foreground text-xs">{{
            parameter.name
          }}</code>
          @if (parameter.description) {
            <span class="text-muted-foreground text-xs">
              {{ parameter.description }}
            </span>
          }
        </div>
      </ng-template>

      <ng-template let-parameter vxCellDef="type">
        {{ t('parameter-types.' + parameter.type) }}
      </ng-template>

      <ng-template let-parameter vxCellDef="defaultValue">
        @if (parameter.defaultValue) {
          <code class="text-xs">{{ parameter.defaultValue }}</code>
        } @else {
          <span class="text-muted-foreground">–</span>
        }
      </ng-template>

      <ng-template let-parameter vxCellDef="constraints">
        <ul class="flex flex-col gap-0.5 text-xs">
          @if (parameter.min) {
            <li>{{ t('constraint-min', { value: parameter.min }) }}</li>
          }
          @if (parameter.max) {
            <li>{{ t('constraint-max', { value: parameter.max }) }}</li>
          }
          @if (parameter.maxLength) {
            <li>
              {{ t('constraint-max-length', { value: parameter.maxLength }) }}
            </li>
          }
          @if (parameter.pattern) {
            <li>
              {{ t('constraint-pattern') }}
              <code>{{ parameter.pattern }}</code>
            </li>
          }
          @if (parameter.allowedValues.length > 0) {
            <li>
              {{
                t('constraint-allowed-values', {
                  values: parameter.allowedValues.join(', '),
                })
              }}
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

  protected readonly rowId = (parameter: BatchJobParameter) => parameter.name;
}
