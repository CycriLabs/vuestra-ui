import { Component, computed, inject, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { Button } from '@eam-js/components/button';
import { Icon } from '@eam-js/components/icon';
import { Select } from '@eam-js/components/select';
import { TranslocoDirective, TranslocoService } from '@eam-js/core/i18n';
import { RuleActionType, RuleActionTypes } from '@eam-js/finances/api';
import { ACTION_VALUE_KINDS, ActionModel, newAction } from './rule-model';
import { RuleValueField } from './rule-value-field';

/** Actions of a rule, i.e. the changes it makes to matching transactions. */
@Component({
  selector: 'rule-actions-editor',
  imports: [Button, Icon, Select, TranslocoDirective, RuleValueField],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-rules'">
      @for (action of actions(); track action) {
        <div class="grid grid-cols-[12rem_1fr_auto] items-start gap-2">
          <eamx-select
            bindLabel="name"
            bindValue="id"
            [ariaLabel]="t('action-type')"
            [clearable]="false"
            [items]="actionTypes()"
            [searchable]="false"
            [value]="action.type().value()"
            (valueChange)="setType($index, $event)"
          />
          <rule-value-field
            [ariaLabel]="t('value')"
            [field]="action.value"
            [kind]="valueKinds[action.type().value()]"
          />
          <button
            eamx-button
            size="icon"
            type="button"
            variant="none"
            [attr.aria-label]="t('remove-action')"
            [disabled]="actions()().value().length === 1"
            (click)="remove($index)"
          >
            <eamx-icon>close</eamx-icon>
          </button>
        </div>
      }
      <span class="eamx-text-muted-xs">{{ t('actions-hint') }}</span>

      <button
        class="self-start"
        eamx-button
        size="sm"
        type="button"
        variant="outline"
        (click)="add()"
      >
        <eamx-icon>add</eamx-icon>
        {{ t('add-action') }}
      </button>
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class RuleActionsEditor {
  private readonly transloco = inject(TranslocoService);

  readonly actions = input.required<FieldTree<ActionModel[]>>();

  protected readonly valueKinds = ACTION_VALUE_KINDS;

  protected readonly actionTypes = computed(() =>
    RuleActionTypes.map(type => ({
      id: type,
      name: this.transloco.translate(`finances.sec-rules.action-types.${type}`),
    }))
  );

  setType(index: number, type: RuleActionType | null) {
    if (!type || this.actions()().value()[index].type === type) {
      return;
    }
    this.actions()().value.update(actions =>
      actions.map((action, i) => (i === index ? newAction(type) : action))
    );
  }

  add() {
    this.actions()().value.update(actions => [
      ...actions,
      newAction('ADD_TAG'),
    ]);
  }

  remove(index: number) {
    this.actions()().value.update(actions =>
      actions.filter((_, i) => i !== index)
    );
  }
}
