import { Component, computed, inject, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { Select } from '@vuestra/components/select';
import { TranslocoDirective, TranslocoService } from '@vuestra/core/i18n';
import { RuleActionType, RuleActionTypes } from '@vuestra/finances/api';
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
          <vx-select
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
            size="icon"
            type="button"
            variant="none"
            vx-button
            [attr.aria-label]="t('remove-action')"
            [disabled]="actions()().value().length === 1"
            (click)="remove($index)"
          >
            <vx-icon>close</vx-icon>
          </button>
        </div>
      }
      <span class="text-muted-foreground text-xs">{{ t('actions-hint') }}</span>

      <button
        class="self-start"
        size="sm"
        type="button"
        variant="outline"
        vx-button
        (click)="add()"
      >
        <vx-icon>add</vx-icon>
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
