import { Component, computed, input, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import { Icon } from '@vuestra/components/icon';
import { TranslocoDirective } from '@vuestra/core/i18n';

/**
 * The message of a failure, with its stack trace collapsed below. The
 * message is the first line, e.g. `java.lang.IllegalStateException: …`.
 */
@Component({
  selector: 'batch-execution-failure',
  imports: [Button, Icon, TranslocoDirective],
  template: `
    <ng-container *transloco="let t; prefix: 'batches.sec-execution-detail'">
      <p class="text-destructive font-medium break-words">{{ message() }}</p>
      @if (stackTrace()) {
        <button
          class="self-start"
          size="sm"
          variant="link"
          vx-button
          [attr.aria-controls]="traceId"
          [attr.aria-expanded]="expanded()"
          (click)="expanded.set(!expanded())"
        >
          <vx-icon size="s">
            {{ expanded() ? 'expand_less' : 'expand_more' }}
          </vx-icon>
          {{ t(expanded() ? 'hide-stack-trace' : 'show-stack-trace') }}
        </button>
        @if (expanded()) {
          <pre
            class="bg-muted max-h-96 overflow-auto rounded-md p-3 text-xs"
            [id]="traceId"
            >{{ stackTrace() }}</pre
          >
        }
      }
    </ng-container>
  `,
  host: { class: 'flex flex-col gap-2' },
})
export class BatchExecutionFailure {
  private static nextId = 0;

  readonly failure = input.required<string>();

  protected readonly traceId = `batch-failure-${BatchExecutionFailure.nextId++}`;
  protected readonly expanded = signal(false);

  private readonly lines = computed(() => this.failure().trim().split('\n'));
  protected readonly message = computed(() => this.lines()[0]);
  protected readonly stackTrace = computed(() =>
    this.lines().slice(1).join('\n').trim()
  );
}
