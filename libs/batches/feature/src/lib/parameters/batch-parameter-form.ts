import { Component, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { BatchJobParameter } from '@vuestra/batches/api';
import { BatchParameterField } from './batch-parameter-field';
import {
  BatchParameterValue,
  BatchParameterValues,
} from './batch-parameter-model';

/**
 * The controls of job parameters, generated from their definitions. Bound to
 * the field of a host form holding the values, so the parameters take part
 * in its validation and submission:
 *
 * ```ts
 * model = signal({ parameters: createParameterValues(parameters) });
 * form = form(this.model, path =>
 *   apply(path.parameters, batchParametersSchema(parameters, messages))
 * );
 * ```
 * ```html
 * <batch-parameter-form [field]="form.parameters" [parameters]="parameters" />
 * ```
 *
 * The start dialog passes the parameters that can be changed manually, the
 * schedule form those that can be scheduled.
 */
@Component({
  selector: 'batch-parameter-form',
  imports: [BatchParameterField],
  template: `
    @for (parameter of parameters(); track parameter.name) {
      <batch-parameter-field
        [field]="fieldOf(parameter)"
        [idPrefix]="idPrefix()"
        [parameter]="parameter"
      />
    }
  `,
  host: { class: 'flex flex-col gap-4' },
})
export class BatchParameterForm {
  readonly parameters = input.required<readonly BatchJobParameter[]>();
  readonly field = input.required<FieldTree<BatchParameterValues>>();
  /** Prefix of the controls' IDs, to keep IDs unique across forms. */
  readonly idPrefix = input('batch-parameter');

  protected fieldOf(
    parameter: BatchJobParameter
  ): FieldTree<BatchParameterValue> {
    return (
      this.field() as unknown as Record<string, FieldTree<BatchParameterValue>>
    )[parameter.name];
  }
}
