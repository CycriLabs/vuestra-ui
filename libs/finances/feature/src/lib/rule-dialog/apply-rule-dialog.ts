import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { createPayload } from '@eam-js/backend/api';
import { Button } from '@eam-js/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@eam-js/components/dialog';
import { Icon } from '@eam-js/components/icon';
import { LoadingButtonDirective } from '@eam-js/components/loading-button';
import { NotificationBox } from '@eam-js/components/notification';
import { SkeletonComponent } from '@eam-js/components/skeleton';
import { ApiError } from '@eam-js/core/http';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { RuleApplicationResultDto, RuleDto } from '@eam-js/finances/api';
import { RulesApiService } from '@eam-js/finances/data-access';
import { indicate } from '@eam-js/utilities/rxjs';

export interface ApplyRuleDialogData {
  rule: RuleDto;
}

/**
 * Applies a rule to existing transactions. A dry run first shows how many
 * transactions match and how many would change.
 */
@Component({
  selector: 'apply-rule-dialog',
  imports: [
    Button,
    DialogImports,
    Icon,
    LoadingButtonDirective,
    NotificationBox,
    SkeletonComponent,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.sec-rules'">
      <div eamx-dialog-title icon="play_arrow">
        {{ t('apply-title', { name: data.rule.name }) }}
      </div>

      <div eamx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error(); as error) {
            <eamx-notification-box type="error">
              {{ error }}
            </eamx-notification-box>
          }

          @if (result(); as result) {
            <eamx-notification-box type="success">
              {{ t('apply-done', { changed: result.changed }) }}
            </eamx-notification-box>
          } @else if (preview.isLoading()) {
            <eamx-skeleton height="20px" width="70%" />
          } @else if (preview.value(); as preview) {
            <p class="eamx-text-sm">
              {{
                t('apply-preview', {
                  matched: preview.matched,
                  changed: preview.changed,
                })
              }}
            </p>
            <span class="eamx-text-muted-xs">{{ t('apply-hint') }}</span>
          }
        </div>
      </div>

      <div align="end" eamx-dialog-actions>
        @if (result()) {
          <button eamx-button type="button" (click)="dialogRef.close(true)">
            {{ t('close') }}
          </button>
        } @else {
          <button
            eamx-button
            type="button"
            variant="outline"
            [disabled]="loading()"
            (click)="dialogRef.close(false)"
          >
            {{ t('cancel') }}
          </button>
          <button
            eamx-button
            type="button"
            [disabled]="loading() || !changes()"
            [loading]="loading()"
            (click)="apply()"
          >
            <eamx-icon>play_arrow</eamx-icon>
            {{ t('apply') }}
          </button>
        }
      </div>
    </ng-container>
  `,
})
export class ApplyRuleDialog {
  private readonly service = inject(RulesApiService);
  protected readonly dialogRef = inject<DialogRef<boolean>>(DialogRef);
  protected readonly data = inject<ApplyRuleDialogData>(DIALOG_DATA);

  readonly loading = signal(false);
  private readonly applyError = signal('');
  protected readonly result = signal<RuleApplicationResultDto | null>(null);

  protected readonly preview = rxResource({
    stream: () =>
      this.service.apply(this.data.rule.id, createPayload({ dryRun: true })),
  });

  protected readonly changes = computed(
    () => this.preview.value()?.changed ?? 0
  );
  protected readonly error = computed(
    () =>
      this.applyError() ||
      (this.preview.error() as ApiError | undefined)?.message
  );

  apply() {
    this.service
      .apply(this.data.rule.id, createPayload({ dryRun: false }))
      .pipe(indicate(this.loading.set))
      .subscribe({
        next: result => this.result.set(result),
        error: (err: ApiError) => this.applyError.set(err.message),
      });
  }
}
