import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { createPayload } from '@vuestra/backend/api';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { LoadingButtonDirective } from '@vuestra/components/loading-button';
import { NotificationBox } from '@vuestra/components/notification';
import { SkeletonComponent } from '@vuestra/components/skeleton';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { RuleApplicationResultDto, RuleDto } from '@vuestra/finances/api';
import { RulesApiService } from '@vuestra/finances/data-access';
import { indicate } from '@vuestra/utilities/rxjs';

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
      <div icon="play_arrow" vx-dialog-title>
        {{ t('apply-title', { name: data.rule.name }) }}
      </div>

      <div vx-dialog-content>
        <div class="flex flex-col gap-3">
          @if (error(); as error) {
            <vx-notification-box type="error">
              {{ error }}
            </vx-notification-box>
          }

          @if (result(); as result) {
            <vx-notification-box type="success">
              {{ t('apply-done', { changed: result.changed }) }}
            </vx-notification-box>
          } @else if (preview.isLoading()) {
            <vx-skeleton height="20px" width="70%" />
          } @else if (preview.value(); as preview) {
            <p class="text-sm">
              {{
                t('apply-preview', {
                  matched: preview.matched,
                  changed: preview.changed,
                })
              }}
            </p>
            <span class="text-muted-foreground text-xs">{{
              t('apply-hint')
            }}</span>
          }
        </div>
      </div>

      <div align="end" vx-dialog-actions>
        @if (result()) {
          <button type="button" vx-button (click)="dialogRef.close(true)">
            {{ t('close') }}
          </button>
        } @else {
          <button
            type="button"
            variant="outline"
            vx-button
            [disabled]="loading()"
            (click)="dialogRef.close(false)"
          >
            {{ t('cancel') }}
          </button>
          <button
            type="button"
            vx-button
            [disabled]="loading() || !changes()"
            [loading]="loading()"
            (click)="apply()"
          >
            <vx-icon>play_arrow</vx-icon>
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
