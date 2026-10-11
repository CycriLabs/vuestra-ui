import { Component, computed, inject, Injector } from '@angular/core';
import { Tag } from '@eam-js/components/tag';
import { Button } from '@eam-js/components/button';
import { CardImports } from '@eam-js/components/card';
import { ConfirmationService } from '@eam-js/components/confirmation-dialog';
import { Dialog } from '@eam-js/components/dialog';
import { Divider } from '@eam-js/components/divider';
import { EmptyState } from '@eam-js/components/empty-state';
import { HeadingActionsPortalComponent } from '@eam-js/components/heading';
import { Icon } from '@eam-js/components/icon';
import { MenuImports } from '@eam-js/components/menu';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { Switch } from '@eam-js/components/switch';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { RuleDto } from '@eam-js/finances/api';
import { truthy } from '@eam-js/utilities/rxjs';
import { TranslocoDatePipe } from '@eam-js/core/l10n';
import {
  ApplyRuleDialog,
  ApplyRuleDialogData,
  describeAction,
  describeCondition,
  RuleDialog,
  RuleDialogData,
  RuleOptions,
} from '../../rule-dialog';
import { RulesStore } from './rules.store';

@Component({
  selector: 'rules-management',
  imports: [
    TranslocoDatePipe,
    TranslocoDirective,
    Tag,
    Button,
    CardImports,
    Divider,
    EmptyState,
    Icon,
    HeadingActionsPortalComponent,
    MenuImports,
    NotificationBox,
    SkeletonComponent,
    Switch,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <eamx-heading-actions-portal id="finances-shell-actions__portal">
        <button eamx-button (click)="onCreate()">
          <eamx-icon>add</eamx-icon> {{ t('sec-settings.add-rule') }}
        </button>
        <button eamx-button (click)="store.reload()">
          <eamx-icon>refresh</eamx-icon>
        </button>
      </eamx-heading-actions-portal>

      @if (store.rules.isError()) {
        <eamx-notification-box type="error">
          {{ store.error() }}
        </eamx-notification-box>
      } @else if (store.rules.isSuccess()) {
        <eamx-card>
          <eamx-card-content>
            @for (entry of entries(); track entry.rule.id) {
              <div class="flex items-start gap-3">
                <eamx-switch
                  class="mt-0.5"
                  [ariaLabel]="t('sec-rules.active')"
                  [checked]="entry.rule.active"
                  [disabled]="store.activeMutation.isPending()"
                  (checkedChange)="onActiveChange(entry.rule, $event)"
                />

                <div
                  class="flex min-w-0 grow flex-col gap-1"
                  [class.opacity-60]="!entry.rule.active"
                >
                  <span class="flex items-center gap-2">
                    <span class="font-medium">{{ entry.rule.name }}</span>
                    @if (entry.rule.effectiveDate) {
                      <eamx-tag>{{
                        t('sec-rules.effective-from', {
                          date:
                            entry.rule.effectiveDate
                            | translocoDate: { dateStyle: 'medium' },
                        })
                      }}</eamx-tag>
                    }
                  </span>
                  <span class="eamx-text-sm">
                    <span class="text-on-muted">{{ t('sec-rules.if') }}</span>
                    @for (condition of entry.conditions; track $index) {
                      @if (!$first) {
                        <span class="text-on-muted">
                          {{ t('sec-rules.join-' + entry.match) }}
                        </span>
                      }
                      {{ t('sec-rules.' + condition.key, condition.params) }}
                    }
                  </span>
                  <span class="eamx-text-sm">
                    <span class="text-on-muted">{{ t('sec-rules.then') }}</span>
                    @for (action of entry.actions; track $index) {
                      {{ t('sec-rules.' + action.key, action.params)
                      }}{{ $last ? '' : ',' }}
                    }
                  </span>
                </div>

                <button eamx-button variant="none" [eamxMenuTrigger]="ruleMenu">
                  <eamx-icon>more_horiz</eamx-icon>
                </button>
                <eamx-menu #ruleMenu="ngMenu">
                  <ng-template ngMenuContent>
                    <button
                      eamxMenuItem
                      value="edit"
                      (click)="onEdit(entry.rule)"
                    >
                      <eamx-icon>edit</eamx-icon>
                      <span>{{ t('sec-rules.edit') }}</span>
                    </button>
                    <button
                      eamxMenuItem
                      value="apply"
                      (click)="onApply(entry.rule)"
                    >
                      <eamx-icon>play_arrow</eamx-icon>
                      <span>{{ t('sec-rules.apply-to-existing') }}</span>
                    </button>
                    <button
                      eamxMenuItem
                      value="delete"
                      variant="destructive"
                      (click)="onDelete(entry.rule)"
                    >
                      <eamx-icon>delete</eamx-icon>
                      <span>{{ t('sec-rules.delete') }}</span>
                    </button>
                  </ng-template>
                </eamx-menu>
              </div>

              @if (!$last) {
                <eamx-divider />
              }
            } @empty {
              <eamx-empty-state
                icon="rule"
                [text]="t('sec-rules.no-rules-description')"
                [title]="t('sec-rules.no-rules')"
              >
                <div class="flex gap-2" slot="actions">
                  <button eamx-button (click)="onCreate()">
                    <eamx-icon>add</eamx-icon>
                    {{ t('sec-settings.add-rule') }}
                  </button>
                </div>
              </eamx-empty-state>
            }
          </eamx-card-content>
        </eamx-card>
      } @else if (store.rules.isLoading()) {
        <eamx-card>
          <eamx-card-content>
            @for (i of [1, 2, 3]; track i) {
              <div class="flex flex-col gap-2">
                <eamx-skeleton height="18px" width="160px" />
                <eamx-skeleton height="14px" width="60%" />
                <eamx-skeleton height="14px" width="40%" />
              </div>
              @if (!$last) {
                <eamx-divider />
              }
            }
          </eamx-card-content>
        </eamx-card>
      }
    </ng-container>
  `,
  providers: [RulesStore, RuleOptions],
})
export class RulesManagement {
  private readonly injector = inject(Injector);
  private readonly dialogService = inject(Dialog);
  private readonly confirmationService = inject(ConfirmationService);
  private readonly options = inject(RuleOptions);
  protected readonly store = inject(RulesStore);

  /** Rules with readable conditions and actions. */
  protected readonly entries = computed(() =>
    this.store.entities().map(rule => {
      const [group] = rule.conditions;
      const grouped = rule.conditions.length === 1 && group.type === 'COMPOUND';
      const conditions = grouped ? (group.conditions ?? []) : rule.conditions;
      return {
        rule,
        match: grouped ? group.operator : 'AND',
        conditions: conditions.map(condition =>
          describeCondition(condition, this.options.label)
        ),
        actions: rule.actions.map(action =>
          describeAction(action, this.options.label)
        ),
      };
    })
  );

  onCreate() {
    this.openRuleDialog({}).subscribe(rule => {
      this.store.reload();
      this.onApply(rule);
    });
  }

  onEdit(rule: RuleDto) {
    this.openRuleDialog({ entity: rule }).subscribe(() => this.store.reload());
  }

  onApply(rule: RuleDto) {
    this.dialogService.open<boolean, ApplyRuleDialogData>(ApplyRuleDialog, {
      data: { rule },
      width: '480px',
      injector: this.injector,
    });
  }

  onActiveChange(rule: RuleDto, active: boolean) {
    this.store.activeMutation.mutate({ rule, active });
  }

  onDelete(rule: RuleDto) {
    this.confirmationService
      .open({
        title: 'finances.sec-rules.delete-title',
        message: 'finances.sec-rules.delete-message',
        params: { name: rule.name },
      })
      .pipe(truthy())
      .subscribe(() => this.store.deleteMutation.mutate(rule));
  }

  private openRuleDialog(data: RuleDialogData) {
    return this.dialogService
      .open<RuleDto | null, RuleDialogData>(RuleDialog, {
        data,
        width: '720px',
        injector: this.injector,
      })
      .closed.pipe(truthy());
  }
}
