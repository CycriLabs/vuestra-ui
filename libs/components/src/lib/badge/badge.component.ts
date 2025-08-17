import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

export type BadgeType =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info';

@Component({
  selector: 'eamx-badge',
  template: `
    <span class="badge" [class]="classes()">
      <ng-content />
      @if (count()) {
        <span class="badge-count">{{ count() }}</span>
      }
    </span>
  `,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        padding: 0.25rem;
        font-size: 0.75rem;
        font-weight: 700;
        line-height: 1;
        text-align: center;
        white-space: nowrap;
        vertical-align: baseline;
        border-radius: 0.25rem;
      }

      .badge-pill {
        border-radius: 10rem;
      }

      .badge-outline {
        background-color: transparent;
        border: 1px solid;
      }

      .badge-primary {
        background-color: var(--primary-color, #007bff);
        color: white;
      }

      .badge-primary.badge-outline {
        color: var(--primary-color, #007bff);
        border-color: var(--primary-color, #007bff);
      }

      .badge-secondary {
        background-color: var(--secondary-color, #6c757d);
        color: white;
      }

      .badge-secondary.badge-outline {
        color: var(--secondary-color, #6c757d);
        border-color: var(--secondary-color, #6c757d);
      }

      .badge-success {
        background-color: var(--success-color, #28a745);
        color: white;
      }

      .badge-success.badge-outline {
        color: var(--success-color, #28a745);
        border-color: var(--success-color, #28a745);
      }

      .badge-danger {
        background-color: var(--danger-color, #dc3545);
        color: white;
      }

      .badge-danger.badge-outline {
        color: var(--danger-color, #dc3545);
        border-color: var(--danger-color, #dc3545);
      }

      .badge-warning {
        background-color: var(--warning-color, #ffc107);
        color: #212529;
      }

      .badge-warning.badge-outline {
        color: var(--warning-color, #ffc107);
        border-color: var(--warning-color, #ffc107);
      }

      .badge-info {
        background-color: var(--info-color, #17a2b8);
        color: white;
      }

      .badge-info.badge-outline {
        color: var(--info-color, #17a2b8);
        border-color: var(--info-color, #17a2b8);
      }

      .badge-count {
        display: inline-block;
        margin-left: 0.25rem;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  /**
   * The type of badge to display
   */
  readonly type = input<BadgeType>('primary');
  /**
   * Whether to display the badge as a pill
   */
  readonly pill = input(false, { transform: booleanAttribute });
  /**
   * Whether to display the badge with an outline style
   * @default false
   */
  readonly outline = input(false, { transform: booleanAttribute });
  /**
   * Optional count to display within the badge
   */
  readonly count = input<number | undefined>(undefined);

  protected readonly classes = computed(() => ({
    'badge-pill': this.pill(),
    'badge-outline': this.outline(),
    ['badge-' + this.type()]: true,
  }));
}
