import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FieldTree, FormField } from '@angular/forms/signals';
import { FormFieldImports } from '@vuestra/components/form-field';
import { Input } from '@vuestra/components/input';
import { Select } from '@vuestra/components/select';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { BatchScheduleFormModel } from './batch-schedule-form-model';
import { describeCron, SCHEDULE_PRESETS, WEEKDAYS } from './cron';

/** A Monday, to name the weekdays in the user's language. */
const MONDAY = new Date(2024, 0, 1);

/**
 * When a schedule executes: a preset with the time, weekday or day of month
 * it needs, or a custom Quartz cron expression. The expression of a preset
 * is shown read-only; it is described in words below.
 */
@Component({
  selector: 'batch-schedule-timing',
  imports: [FormField, FormFieldImports, Input, Select, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-schedule-form'">
      @let f = form();
      @let preset = f.preset().value();
      <vx-form-field>
        <label for="batch-schedule-preset" vxLabel>{{ t('preset') }}</label>
        <vx-select
          bindLabel="label"
          bindValue="value"
          id="batch-schedule-preset"
          [ariaLabel]="t('preset')"
          [clearable]="false"
          [formField]="f.preset"
          [items]="presets()"
          [searchable]="false"
        />
      </vx-form-field>

      @if (preset === 'weekly') {
        <vx-form-field>
          <label for="batch-schedule-weekday" vxLabel>{{ t('weekday') }}</label>
          <vx-select
            bindLabel="label"
            bindValue="value"
            id="batch-schedule-weekday"
            [ariaLabel]="t('weekday')"
            [clearable]="false"
            [formField]="f.weekday"
            [items]="weekdays()"
            [searchable]="false"
          />
        </vx-form-field>
      }
      @if (preset === 'monthly') {
        <vx-form-field>
          <label for="batch-schedule-day" vxLabel>{{
            t('day-of-month')
          }}</label>
          <input
            id="batch-schedule-day"
            inputmode="numeric"
            step="1"
            type="number"
            vxInput
            [formField]="f.dayOfMonth"
          />
          <vx-hint>{{ t('day-of-month-hint') }}</vx-hint>
        </vx-form-field>
      }
      @if (preset === 'daily' || preset === 'weekly' || preset === 'monthly') {
        <vx-form-field>
          <label for="batch-schedule-time" vxLabel>{{ t('time') }}</label>
          <input
            id="batch-schedule-time"
            type="time"
            vxInput
            [formField]="f.time"
          />
        </vx-form-field>
      }

      <vx-form-field>
        <label for="batch-schedule-cron" vxLabel>
          {{ t('cron-expression') }}
        </label>
        <input
          autocomplete="off"
          class="font-mono"
          id="batch-schedule-cron"
          spellcheck="false"
          type="text"
          vxInput
          [formField]="f.cronExpression"
        />
        <vx-hint>
          @if (description(); as description) {
            {{ description }} ({{ f.timeZone().value() }})
          } @else {
            {{ t('cron-hint') }}
          }
        </vx-hint>
      </vx-form-field>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-4' },
})
export class BatchScheduleTiming {
  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  readonly form = input.required<FieldTree<BatchScheduleFormModel>>();

  protected readonly presets = computed(() => {
    // translated again when the language changes
    this.lang();
    return SCHEDULE_PRESETS.map(value => ({
      value,
      label: this.transloco.translate(
        `batches.sec-schedule-form.presets.${value}`
      ),
    }));
  });

  protected readonly weekdays = computed(() => {
    const format = new Intl.DateTimeFormat(this.lang(), { weekday: 'long' });
    return WEEKDAYS.map((value, index) => ({
      value,
      label: format.format(
        new Date(MONDAY.getFullYear(), MONDAY.getMonth(), index + 1)
      ),
    }));
  });

  protected readonly description = computed(() =>
    describeCron(this.form().cronExpression().value(), this.lang())
  );
}
