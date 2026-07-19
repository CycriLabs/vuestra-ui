import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  OnDestroy,
  OnInit,
  output,
} from '@angular/core';
import { cva } from '../core';
import { Icon } from '../icon';
import { ToastEntry } from './toast-data';

const iconMap = {
  info: 'notifications_none',
  warning: 'priority_high',
  success: 'done',
  error: 'clear',
};

/**
 * The minimum time in milliseconds a toast stays visible after the pointer
 * left it, so it does not disappear the moment the user stops hovering.
 */
const RESUME_DURATION = 1000;

export const toastVariants = cva(
  'pointer-events-auto flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm shadow-lg transition-all duration-300 ease-out starting:translate-x-4 starting:opacity-0',
  {
    variants: {
      type: {
        info: 'bg-info-container text-on-info-container border-info-subtle',
        success:
          'bg-success-container text-on-success-container border-success-subtle',
        warning:
          'bg-warning-container text-on-warning-container border-warning-subtle',
        error: 'bg-error-container text-on-error-container border-error-subtle',
      },
    },
  }
);

/**
 * A single toast. Dismisses itself after the configured duration, pauses
 * while hovered and closes on click.
 */
@Component({
  selector: 'eamx-toast',
  imports: [Icon],
  template: `
    <div class="flex p-0.5">
      <eamx-icon size="s">{{ icon() }}</eamx-icon>
    </div>

    <div class="grow">
      @if (toast().title) {
        <div class="font-semibold">{{ toast().title }}</div>
      }
      <div>{{ toast().message }}</div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
    '[attr.role]': 'role()',
    '(click)': 'closed.emit()',
    '(mouseenter)': 'pause()',
    '(mouseleave)': 'resume()',
  },
})
export class Toast implements OnInit, OnDestroy {
  readonly toast = input.required<ToastEntry>();
  readonly closed = output<void>();

  protected readonly icon = computed(() => iconMap[this.toast().type]);
  protected readonly role = computed(() =>
    this.toast().type === 'error' ? 'alert' : 'status'
  );
  protected readonly computedClass = computed(() =>
    toastVariants({ type: this.toast().type })
  );

  private timeoutId: ReturnType<typeof setTimeout> | undefined;
  private expiresAt = 0;
  private remaining = 0;

  ngOnInit(): void {
    this.remaining = this.toast().duration;
    this.start();
  }

  ngOnDestroy(): void {
    this.clear();
  }

  protected pause(): void {
    if (this.timeoutId === undefined) {
      return;
    }

    this.clear();
    this.remaining = Math.max(this.expiresAt - Date.now(), RESUME_DURATION);
  }

  protected resume(): void {
    this.start();
  }

  private start(): void {
    if (this.remaining <= 0) {
      return;
    }

    this.expiresAt = Date.now() + this.remaining;
    this.timeoutId = setTimeout(() => this.closed.emit(), this.remaining);
  }

  private clear(): void {
    if (this.timeoutId !== undefined) {
      clearTimeout(this.timeoutId);
      this.timeoutId = undefined;
    }
  }
}
