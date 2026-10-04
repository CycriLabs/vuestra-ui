import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import {
  focusFirstInvalidField,
  FormFieldImports,
} from '@eam-js/components/form-field';
import { Icon } from '@eam-js/components/icon';
import { Input } from '@eam-js/components/input';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { Switch } from '@eam-js/components/switch';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { RuleDto } from '@eam-js/finances/api';
import { RulesApiService } from '@eam-js/finances/data-access';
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
    MatDatepickerModule,
    FormField,
    FormRoot,
    Button,
    DialogImports,
    FormFieldImports,
    Icon,
    Input,
    LoadingButtonDirective,
    NotificationBox,
    Switch,
    TranslocoDirective,
    RuleActionsEditor,
    RuleConditionsEditor,
  ],
  template: `
    <form *transloco="let t; prefix: 'finances.sec-rules'" [formRoot]="form">
      <div eamx-dialog-title icon="rule">
        {{ t(data?.entity ? 'edit-title' : 'create-title') }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-4">
          @if (error()) {
            <eamx-notification-box type="error">
              {{ error() }}
            </eamx-notification-box>
          }

          <div class="grid grid-cols-[1fr_12rem] items-start gap-x-3">
            <eamx-form-field>
              <label eamxLabel for="rule-name">{{ t('name') }}</label>
              <input
                eamxInput
                id="rule-name"
                type="text"
                [formField]="form.name"
                [placeholder]="t('name-placeholder')"
              />
            </eamx-form-field>

            <eamx-form-field>
              <label eamxLabel for="rule-effective-date">
                {{ t('effective-date') }}
              </label>
              <input
                eamxInput
                id="rule-effective-date"
                [formField]="form.effectiveDate"
                [matDatepicker]="datepicker"
                [placeholder]="t('effective-date-placeholder')"
              />
              <mat-datepicker-toggle matIconSuffix [for]="datepicker" />
              <mat-datepicker #datepicker />
            </eamx-form-field>
          </div>

          <section class="flex flex-col gap-2">
            <h3 class="eamx-text-sm font-medium">{{ t('conditions') }}</h3>

            @if (keepConditions) {
              <eamx-notification-box type="info">
                {{ t('conditions-not-editable') }}
              </eamx-notification-box>
            } @else {
              <rule-conditions-editor
                [conditions]="form.conditions"
                [match]="form.match"
              />
            }
          </section>

          <section class="flex flex-col gap-2">
            <h3 class="eamx-text-sm font-medium">{{ t('actions') }}</h3>

            <rule-actions-editor [actions]="form.actions" />
          </section>

          <div class="flex items-center gap-3">
            <eamx-switch
              ariaDescribedby="rule-active-hint"
              ariaLabelledby="rule-active"
              [checked]="model().active"
              (checkedChange)="setActive($event)"
            />
            <span class="flex flex-col">
              <span class="eamx-text-sm" id="rule-active">
                {{ t('active') }}
              </span>
              <span class="eamx-text-muted-xs" id="rule-active-hint">
                {{ t('active-hint') }}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        <button
          eamx-button
          type="button"
          variant="outline"
          [disabled]="form().submitting()"
          (click)="dialogRef.close(null)"
        >
          {{ t('cancel') }}
        </button>
        <button
          eamx-button
          type="submit"
          [disabled]="form().submitting()"
          [loading]="form().submitting()"
        >
          <eamx-icon>save</eamx-icon>
          {{ t('save') }}
        </button>
      </div>
    </form>
  `,
  providers: [provideDateFnsAdapter()],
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

  readonly error = signal('');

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
            this.error.set((err as ApiError).message);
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
