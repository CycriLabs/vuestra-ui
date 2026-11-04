import { Component, computed, input } from '@angular/core';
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
  'vx-notification-box flex w-full items-start gap-3 rounded-(--notification-box-radius) border p-(--notification-box-padding) text-sm',
  {
    variants: {
      type: {
        info: 'bg-info-50 text-info-900 border-info-200',
        success: 'bg-success-50 text-success-900 border-success-200',
        warning: 'bg-warning-50 text-warning-900 border-warning-200',
        error: 'bg-destructive-50 text-destructive-900 border-destructive-200',
      },
    },
  }
);

@Component({
  selector: 'vx-notification-box',
  imports: [Icon],
  template: `
    <div class="flex p-0.5">
      <vx-icon size="s">{{ icon() }}</vx-icon>
    </div>

    <div class="grow">
      <ng-content />
    </div>
  `,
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
