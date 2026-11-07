import { Component, computed, inject, Injector } from '@angular/core';
import { Tag } from '@vuestra/components/tag';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { ConfirmationService } from '@vuestra/components/confirmation-dialog';
import { Dialog } from '@vuestra/components/dialog';
import { Divider } from '@vuestra/components/divider';
import { EmptyState } from '@vuestra/components/empty-state';
import { FeatureShellActions } from '@vuestra/components/feature-shell-container';
import { Icon } from '@vuestra/components/icon';
import { MenuImports } from '@vuestra/components/menu';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { Switch } from '@vuestra/components/switch';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { RuleDto } from '@vuestra/finances/api';
import { truthy } from '@vuestra/utilities/rxjs';
import { TranslocoDatePipe } from '@vuestra/core/l10n';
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
    FeatureShellActions,
    MenuImports,
    NotificationBox,
    SkeletonComponent,
    Switch,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances'">
      <ng-container *vxShellActions>
        <button vx-button (click)="onCreate()">
          <vx-icon>add</vx-icon> {{ t('sec-settings.add-rule') }}
        </button>
        <button
          variant="outline"
          vx-button
          [attr.aria-label]="t('actions.refresh')"
          (click)="store.reload()"
        >
          <vx-icon>refresh</vx-icon>
        </button>
      </ng-container>

      @if (store.rules.isError()) {
        <vx-notification-box type="error">
          {{ store.error() }}
        </vx-notification-box>
      } @else if (store.rules.isSuccess()) {
        <vx-card>
          <vx-card-content>
            @for (entry of entries(); track entry.rule.id) {
              <div class="flex items-start gap-3">
                <vx-switch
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
                      <vx-tag>{{
                        t('sec-rules.effective-from', {
                          date:
                            entry.rule.effectiveDate
                            | translocoDate: { dateStyle: 'medium' },
                        })
                      }}</vx-tag>
                    }
                  </span>
                  <span class="text-sm">
                    <span class="text-muted-foreground">{{
                      t('sec-rules.if')
                    }}</span>
                    @for (condition of entry.conditions; track $index) {
                      @if (!$first) {
                        <span class="text-muted-foreground">
                          {{ t('sec-rules.join-' + entry.match) }}
                        </span>
                      }
                      {{ t('sec-rules.' + condition.key, condition.params) }}
                    }
                  </span>
                  <span class="text-sm">
                    <span class="text-muted-foreground">{{
                      t('sec-rules.then')
                    }}</span>
                    @for (action of entry.actions; track $index) {
                      {{ t('sec-rules.' + action.key, action.params)
                      }}{{ $last ? '' : ',' }}
                    }
                  </span>
                </div>

                <button
                  variant="none"
                  vx-button
                  [attr.aria-label]="t('actions.more')"
                  [vxMenuTrigger]="ruleMenu"
                >
                  <vx-icon>more_horiz</vx-icon>
                </button>
                <vx-menu #ruleMenu="ngMenu">
                  <ng-template ngMenuContent>
                    <button
                      value="edit"
                      vxMenuItem
                      (click)="onEdit(entry.rule)"
                    >
                      <vx-icon>edit</vx-icon>
                      <span>{{ t('sec-rules.edit') }}</span>
                    </button>
                    <button
                      value="apply"
                      vxMenuItem
                      (click)="onApply(entry.rule)"
                    >
                      <vx-icon>play_arrow</vx-icon>
                      <span>{{ t('sec-rules.apply-to-existing') }}</span>
                    </button>
                    <button
                      value="delete"
                      variant="destructive"
                      vxMenuItem
                      (click)="onDelete(entry.rule)"
                    >
                      <vx-icon>delete</vx-icon>
                      <span>{{ t('sec-rules.delete') }}</span>
                    </button>
                  </ng-template>
                </vx-menu>
              </div>

              @if (!$last) {
                <vx-divider />
              }
            } @empty {
              <vx-empty-state
                icon="rule"
                [text]="t('sec-rules.no-rules-description')"
                [title]="t('sec-rules.no-rules')"
              >
                <div class="flex gap-2" slot="actions">
                  <button vx-button (click)="onCreate()">
                    <vx-icon>add</vx-icon>
                    {{ t('sec-settings.add-rule') }}
                  </button>
                </div>
              </vx-empty-state>
            }
          </vx-card-content>
        </vx-card>
      } @else if (store.rules.isLoading()) {
        <vx-card>
          <vx-card-content>
            @for (i of [1, 2, 3]; track i) {
              <div class="flex flex-col gap-2">
                <vx-skeleton height="18px" width="160px" />
                <vx-skeleton height="14px" width="60%" />
                <vx-skeleton height="14px" width="40%" />
              </div>
              @if (!$last) {
                <vx-divider />
              }
            }
          </vx-card-content>
        </vx-card>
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
