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
        info: 'border-(--notification-box-info-border) bg-(--notification-box-info-background) text-(--notification-box-info-foreground)',
        success:
          'border-(--notification-box-success-border) bg-(--notification-box-success-background) text-(--notification-box-success-foreground)',
        warning:
          'border-(--notification-box-warning-border) bg-(--notification-box-warning-background) text-(--notification-box-warning-foreground)',
        error:
          'border-(--notification-box-error-border) bg-(--notification-box-error-background) text-(--notification-box-error-foreground)',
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
