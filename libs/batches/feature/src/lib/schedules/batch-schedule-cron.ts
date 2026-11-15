import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoService } from '@vuestra/core/i18n';
import { describeCronIn } from './cron-description';

/**
 * The timing of a schedule: the cron expression in words, the expression
 * itself and the time zone it is evaluated in, as its times are those of
 * the zone and not the user's.
 */
@Component({
  selector: 'batch-schedule-cron',
  template: `
    @if (description(); as description) {
      <span>{{ description }}</span>
    }
    <span class="text-muted-foreground flex flex-wrap items-center gap-x-2">
      <code class="text-xs">{{ cronExpression() }}</code>
      <span class="text-xs">{{ timeZone() }}</span>
    </span>
  `,
  host: { class: 'flex min-w-0 flex-col gap-0.5' },
})
export class BatchScheduleCron {
  private readonly transloco = inject(TranslocoService);
  private readonly lang = toSignal(this.transloco.langChanges$, {
    initialValue: this.transloco.getActiveLang(),
  });

  readonly cronExpression = input.required<string>();
  readonly timeZone = input.required<string>();

  protected readonly description = computed(() =>
    describeCronIn(this.transloco, this.cronExpression(), this.lang())
  );
}
