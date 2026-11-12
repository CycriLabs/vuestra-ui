import {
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
  'pointer-events-auto flex w-full cursor-pointer items-start gap-3 rounded-(--toast-radius) border p-(--toast-padding) text-sm shadow-(--toast-shadow) transition-all duration-300 ease-out starting:translate-x-4 starting:opacity-0',
  {
    variants: {
      type: {
        info: 'border-(--toast-info-border) bg-(--toast-info-background) text-(--toast-info-foreground)',
        success:
          'border-(--toast-success-border) bg-(--toast-success-background) text-(--toast-success-foreground)',
        warning:
          'border-(--toast-warning-border) bg-(--toast-warning-background) text-(--toast-warning-foreground)',
        error:
          'border-(--toast-error-border) bg-(--toast-error-background) text-(--toast-error-foreground)',
      },
    },
  }
);

/**
 * A single toast. Dismisses itself after the configured duration, pauses
 * while hovered and closes on click, also after running its action.
 */
@Component({
  selector: 'vx-toast',
  imports: [Icon],
  template: `
    <div class="flex p-0.5">
      <vx-icon size="s">{{ icon() }}</vx-icon>
    </div>

    <div class="grow">
      @if (toast().title) {
        <div class="font-semibold">{{ toast().title }}</div>
      }
      <div>{{ toast().message }}</div>
      @if (toast().action; as action) {
        <button
          class="mt-1 font-semibold underline-offset-4 hover:underline"
          type="button"
          (click)="action.run()"
        >
          {{ action.label }}
        </button>
      }
    </div>
  `,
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
