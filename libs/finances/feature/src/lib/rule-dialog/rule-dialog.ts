import { DatePicker } from '@vuestra/components/date-picker';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@vuestra/components/form-field';
import { Icon } from '@vuestra/components/icon';
import { Input } from '@vuestra/components/input';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { ApiErrorBox, NotificationBox } from '@vuestra/components/notification';
import { Switch } from '@vuestra/components/switch';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { RuleDto } from '@vuestra/finances/api';
import { RulesApiService } from '@vuestra/finances/data-access';
import { lastValueFrom } from 'rxjs';
import { RuleActionsEditor } from './rule-actions-editor';
import { RuleConditionsEditor } from './rule-conditions-editor';
import { isEditable, ruleSchema, toRuleModel, toSaveRule } from './rule-model';

export interface RuleDialogData {
  entity?: RuleDto | null;
}

/**
 * Creates or edits a rule: conditions that select transactions and actions
 * that change them. Closes with the saved rule.
 */
@Component({
  selector: 'rule-dialog',
  imports: [
    DatePicker,
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    ApiErrorBox,
    NotificationBox,
    Switch,
    TranslocoDirective,
    RuleActionsEditor,
    RuleConditionsEditor,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances.sec-rules'" [formRoot]="form">
      <div icon="rule" vx-dialog-title>
        {{ t(data?.entity ? 'edit-title' : 'create-title') }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (error()) {
            <vx-api-error-box [apiError]="error()" />
          }

          <div class="grid grid-cols-[1fr_12rem] items-start gap-x-3">
            <vx-form-field>
              <label for="rule-name" vxLabel>{{ t('name') }}</label>
              <input
                id="rule-name"
                type="text"
                vxInput
                [formField]="form.name"
                [placeholder]="t('name-placeholder')"
              />
            </vx-form-field>

            <vx-form-field>
              <label for="rule-effective-date" vxLabel>
                {{ t('effective-date') }}
              </label>
              <vx-date-picker
                id="rule-effective-date"
                [formField]="form.effectiveDate"
                [placeholder]="t('effective-date-placeholder')"
              />
            </vx-form-field>
          </div>

          <section class="flex flex-col gap-2">
            <h3 class="text-sm font-medium">{{ t('conditions') }}</h3>

            @if (keepConditions) {
              <vx-notification-box type="info">
                {{ t('conditions-not-editable') }}
              </vx-notification-box>
            } @else {
              <rule-conditions-editor
                [conditions]="form.conditions"
                [match]="form.match"
              />
            }
          </section>

          <section class="flex flex-col gap-2">
            <h3 class="text-sm font-medium">{{ t('actions') }}</h3>

            <rule-actions-editor [actions]="form.actions" />
          </section>

          <div class="flex items-center gap-3">
            <vx-switch
              ariaDescribedby="rule-active-hint"
              ariaLabelledby="rule-active"
              [checked]="model().active"
              (checkedChange)="setActive($event)"
            />
            <span class="flex flex-col">
              <span class="text-sm" id="rule-active">
                {{ t('active') }}
              </span>
              <span class="text-muted-foreground text-xs" id="rule-active-hint">
                {{ t('active-hint') }}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vx-button
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="submit"
          vx-button
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <vx-icon>save</vx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
})
export class RuleDialog {
  private readonly service = inject(RulesApiService);
  private readonly transloco = inject(TranslocoService);
  protected readonly dialogRef = inject<DialogRef<RuleDto | null>>(DialogRef);
  protected readonly data = inject<RuleDialogData | null>(DIALOG_DATA, {
    optional: true,
  });

  /** Conditions the editor cannot show; they are saved unchanged. */
  protected readonly keepConditions =
    this.data?.entity && !isEditable(this.data.entity.conditions)
      ? this.data.entity.conditions
      : undefined;

  readonly error = signal<ApiError | null>(null);

  protected readonly model = signal(toRuleModel(this.data?.entity));

  protected readonly form = form(
    this.model,
    ruleSchema(() =>
      this.transloco.translate('finances.sec-rules.invalid-amount')
    ),
    {
      submission: {
        action: async f => {
          const payload = createPayload(
            toSaveRule(f().value(), this.keepConditions)
          );
          const id = this.data?.entity?.id;
          try {
            const rule = await lastValueFrom(
              id
                ? this.service.update(id, payload)
                : this.service.create(payload)
            );
            this.dialogRef.close(rule);
          } catch (err: unknown) {
            this.error.set(err as ApiError);
          }
        },
        onInvalid: focusFirstInvalidField,
      },
    }
  );

  setActive(active: boolean) {
    this.model.update(model => ({ ...model, active }));
  }
}
