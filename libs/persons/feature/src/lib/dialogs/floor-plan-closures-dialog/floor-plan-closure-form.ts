import { Component, inject, input, signal } from '@angular/core';
import {
  form,
  FormField,
  FormRoot,
  maxLength,
  required,
  validate,
} from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { DatePicker } from '@vuestra/components/date-picker';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { CreateFloorPlanClosureDto } from '@vuestra/persons/api';
import { startOfDay } from 'date-fns';
import {
  endsBeforeStart,
  formatEmploymentDate,
} from '../employee-dialog/employment-model';

interface ClosureModel {
  from: Date | null;
  until: Date | null;
  reason: string;
}

const EMPTY_CLOSURE: ClosureModel = { from: null, until: null, reason: '' };

/**
 * Adds a closure to a floor plan: the period, from today on, and an optional
 * reason. Cleared once the closure is saved; a failed save keeps the input.
 */
@Component({
  selector: 'floor-plan-closure-form',
  imports: [
    FormField,
    FormRoot,
    Button,
    DatePicker,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    TranslocoDirective,
  ],
  template: `
    <form
      *transloco="let t; prefix: 'persons.floorPlanClosuresDialog'"
      class="flex flex-col gap-3 border-t pt-4"
      [attr.aria-label]="t('add')"
      [formRoot]="form"
    >
      <h3 class="text-sm font-medium">{{ t('add') }}</h3>
      <div class="grid gap-3 sm:grid-cols-2">
        <vx-form-field>
          <label for="floor-plan-closure-from" vxLabel>
            {{ t('from') }}
          </label>
          <vx-date-picker
            id="floor-plan-closure-from"
            [dateFilter]="fromToday"
            [formField]="form.from"
          />
        </vx-form-field>
        <vx-form-field>
          <label for="floor-plan-closure-until" vxLabel>
            {{ t('until') }}
          </label>
          <vx-date-picker
            id="floor-plan-closure-until"
            [dateFilter]="fromStart"
            [formField]="form.until"
          />
        </vx-form-field>
      </div>
      <vx-form-field>
        <label for="floor-plan-closure-reason" vxLabel>
          {{ t('reason') }}
        </label>
        <input
          id="floor-plan-closure-reason"
          type="text"
          vxInput
          [formField]="form.reason"
        />
        <vx-hint>{{ t('reasonHint') }}</vx-hint>
      </vx-form-field>
      <div class="flex justify-end">
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>add</vx-icon> {{ t('addButton') }}
        </button>
      </div>
    </form>
  `,
})
export class FloorPlanClosureForm {
  private readonly transloco = inject(TranslocoService);

  /** Saves the closure; a rejection keeps the input. */
  readonly save =
    input.required<(closure: CreateFloorPlanClosureDto) => Promise<unknown>>();

  private readonly today = startOfDay(new Date());
  // [min] is reserved for the field state of [formField]
  /** Closures start today or later. */
  protected readonly fromToday = (date: Date) => date >= this.today;
  /** Closures end on or after their start. */
  protected readonly fromStart = (date: Date) =>
    date >= (this.model().from ?? this.today);

  protected readonly model = signal<ClosureModel>({ ...EMPTY_CLOSURE });

  protected readonly form = form(
    this.model,
    schemaPath => {
      required(schemaPath.from);
      required(schemaPath.until);
      maxLength(schemaPath.reason, 255);
      validate(schemaPath.until, ({ value, valueOf }) =>
        endsBeforeStart(valueOf(schemaPath.from), value())
          ? {
              kind: 'until-before-from',
              message: this.transloco.translate(
                'persons.floorPlanClosuresDialog.untilBeforeFrom'
              ),
            }
          : undefined
      );
    },
    {
      submission: {
        action: async fields => {
          const { from, until, reason } = fields().value();
          try {
            await this.save()({
              from: formatEmploymentDate(from) ?? '',
              until: formatEmploymentDate(until) ?? '',
              reason: reason.trim() || null,
            });
            fields().reset({ ...EMPTY_CLOSURE });
          } catch {
            // reported by the caller; keep the input to correct it
          }
          return undefined;
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );
}
