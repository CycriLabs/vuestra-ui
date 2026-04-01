import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { cva } from '../core';
import { Icon } from '../icon';

export type NotificationType = 'error' | 'info' | 'success' | 'warning';

const iconMap = {
  info: 'notifications_none',
  warning: 'priority_high',
  success: 'done',
  error: 'clear',
};

export const notificationVariants = cva(
  'flex w-full items-start gap-3 rounded-xl border p-3 text-sm',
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

@Component({
  selector: 'eamx-notification-box',
  imports: [Icon],
  template: `
    <div class="flex p-0.5">
      <eamx-icon size="s">{{ icon() }}</eamx-icon>
    </div>

    <div class="grow">
      <ng-content />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'computedClass()',
    role: 'alert',
  },
})
export class NotificationBox {
  readonly type = input<NotificationType>('info');

  protected readonly icon = computed(() => iconMap[this.type()]);

  protected readonly computedClass = computed(() =>
    notificationVariants({ type: this.type() })
  );
}
