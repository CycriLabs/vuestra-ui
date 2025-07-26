/**
 * Empty State Component
 *
 * A flexible empty state component inspired by Vuetify's VEmptyState.
 * Use this component to display empty states with optional media, headlines, titles, text, and actions.
 *
 * @example
 * Basic usage:
 * ```html
 * <eamx-empty-state
 *   title="No items found"
 *   text="Try adjusting your search criteria"
 *   icon="search"
 *   actionText="Clear filters"
 *   (actionClick)="clearFilters()"
 * />
 * ```
 *
 * @example
 * With custom content:
 * ```html
 * <eamx-empty-state title="Welcome to our app">
 *   <div>Your custom content goes here</div>
 *   <button slot="actions" mat-raised-button>Get Started</button>
 * </eamx-empty-state>
 * ```
 *
 * @example
 * With image and custom styling:
 * ```html
 * <eamx-empty-state
 *   headline="404"
 *   title="Page not found"
 *   text="The page you're looking for doesn't exist"
 *   image="/assets/404-illustration.svg"
 *   size="large"
 *   justify="center"
 *   bgColor="#f5f5f5"
 * />
 * ```
 */
import { NgClass } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';

export type EmptyStateJustification = 'start' | 'center' | 'end';
export type EmptyStateSize = 'small' | 'medium' | 'large';

@Component({
  selector: 'eamx-empty-state',
  imports: [NgClass, MatIcon],
  template: `
    <div [ngClass]="containerClasses()" [style]="containerStyle()">
      <!-- Media Section -->
      @if (hasMedia()) {
        <div class="empty-state__media">
          @if (image()) {
            <img
              [src]="image()"
              [alt]="title() || 'Empty state illustration'"
              [style.height.px]="mediaSize()"
              [style.width]="'auto'"
            />
          } @else if (icon()) {
            <mat-icon
              [style.font-size.px]="mediaSize()"
              [style.width.px]="mediaSize()"
              [style.height.px]="mediaSize()"
            >
              {{ icon() }}
            </mat-icon>
          }
          <!-- Custom media content slot -->
          <ng-content select="[slot=media]" />
        </div>
      }

      <!-- Headline Section -->
      @if (headline()) {
        <div class="empty-state__headline">
          {{ headline() }}
        </div>
      }
      <ng-content select="[slot=headline]" />

      <!-- Title Section -->
      @if (title()) {
        <div class="empty-state__title">
          {{ title() }}
        </div>
      }
      <ng-content select="[slot=title]" />

      <!-- Text Section -->
      @if (text()) {
        <div class="empty-state__text" [style.max-width.px]="textWidth()">
          {{ text() }}
        </div>
      }
      <ng-content select="[slot=text]" />

      <!-- Default Content Section -->
      <div class="empty-state__content">
        <ng-content />
      </div>

      <!-- Actions Section -->
      @if (hasActions()) {
        <div class="empty-state__actions">
          @if (actionText()) {
            <button
              class="empty-state__action-btn"
              [style.color]="actionColor()"
              [disabled]="disabled()"
              (click)="onActionClick($event)"
            >
              {{ actionText() }}
            </button>
          }
        </div>
      }

      <ng-content select="[slot=actions]" />
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
      }

      .empty-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 24px;
        min-height: 200px;
        text-align: center;
        width: 100%;
        box-sizing: border-box;
      }

      .empty-state--start {
        align-items: flex-start;
        text-align: left;
      }

      .empty-state--end {
        align-items: flex-end;
        text-align: right;
      }

      .empty-state__media {
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
      }

      .empty-state__media img {
        max-width: 100%;
        height: auto;
        object-fit: contain;
        border-radius: 4px;
      }

      .empty-state__media mat-icon {
        color: rgba(0, 0, 0, 0.54);
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .empty-state__headline {
        font-size: 1.5rem;
        font-weight: 400;
        line-height: 1.334;
        margin-bottom: 8px;
        color: rgba(0, 0, 0, 0.6);
        max-width: 100%;
      }

      .empty-state__title {
        font-size: 1.25rem;
        font-weight: 500;
        line-height: 1.6;
        margin-bottom: 4px;
        color: rgba(0, 0, 0, 0.87);
        max-width: 100%;
      }

      .empty-state__text {
        font-size: 0.875rem;
        font-weight: 400;
        line-height: 1.43;
        color: rgba(0, 0, 0, 0.6);
        margin-bottom: 16px;
        margin-left: auto;
        margin-right: auto;
      }

      .empty-state__content {
        margin: 16px 0;
        width: 100%;
      }

      .empty-state__content:empty {
        margin: 0;
      }

      .empty-state__actions {
        display: flex;
        gap: 8px;
        align-items: center;
        justify-content: center;
        flex-wrap: wrap;
        width: 100%;
        margin-top: 8px;
      }

      .empty-state--start .empty-state__actions {
        justify-content: flex-start;
      }

      .empty-state--end .empty-state__actions {
        justify-content: flex-end;
      }

      .empty-state__action-btn {
        margin: 4px;
      }

      /* Size variants */
      .empty-state--small {
        padding: 16px;
        min-height: 120px;
      }

      .empty-state--small .empty-state__media {
        margin-bottom: 12px;
      }

      .empty-state--small .empty-state__headline {
        font-size: 1.25rem;
        margin-bottom: 6px;
      }

      .empty-state--small .empty-state__title {
        font-size: 1.125rem;
        margin-bottom: 4px;
      }

      .empty-state--small .empty-state__text {
        margin-bottom: 12px;
      }

      .empty-state--large {
        padding: 32px;
        min-height: 300px;
      }

      .empty-state--large .empty-state__media {
        margin-bottom: 24px;
      }

      .empty-state--large .empty-state__headline {
        font-size: 2rem;
        margin-bottom: 12px;
      }

      .empty-state--large .empty-state__title {
        font-size: 1.5rem;
        margin-bottom: 8px;
      }

      .empty-state--large .empty-state__text {
        margin-bottom: 24px;
      }

      /* Dark theme support (if using Angular Material theming) */
      /* @media (prefers-color-scheme: dark) { */
      .dark-theme {
        .empty-state__headline {
          color: rgba(255, 255, 255, 0.7);
        }

        .empty-state__title {
          color: rgba(255, 255, 255, 0.87);
        }

        .empty-state__text {
          color: rgba(255, 255, 255, 0.6);
        }

        .empty-state__media mat-icon {
          color: rgba(255, 255, 255, 0.54);
        }
      }

      /* Responsive adjustments */
      @media (max-width: 600px) {
        .empty-state {
          padding: 16px;
        }

        .empty-state__headline {
          font-size: 1.25rem;
        }

        .empty-state__title {
          font-size: 1.125rem;
        }

        .empty-state__text {
          font-size: 0.8125rem;
        }

        .empty-state__actions {
          flex-direction: column;
          align-items: stretch;
        }

        .empty-state__action-btn {
          width: 100%;
          margin: 4px 0;
        }
      }

      @media (max-width: 400px) {
        .empty-state--large,
        .empty-state--medium,
        .empty-state--small {
          padding: 12px;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'eamx-empty-state',
    role: 'region',
    '[attr.aria-label]': 'title() || headline() || "Empty state"',
  },
})
export class EmptyState {
  // Content props
  readonly headline = input<string>();
  readonly title = input<string>();
  readonly text = input<string>();
  readonly textWidth = input<number>(500);

  // Media props
  readonly icon = input<string>();
  readonly image = input<string>();
  readonly size = input<EmptyStateSize>('medium');

  // Action props
  readonly actionText = input<string>();
  readonly actionColor = input<'primary' | 'accent' | 'warn'>('primary');

  // Layout props
  readonly justify = input<EmptyStateJustification>('center');
  readonly bgColor = input<string>();
  readonly color = input<string>();
  readonly height = input<string | number>();
  readonly width = input<string | number>();

  // Behavior props
  readonly disabled = input(false, { transform: booleanAttribute });

  // Events
  readonly actionClick = output<Event>();

  protected readonly containerClasses = computed(() => ({
    'empty-state': true,
    [`empty-state--${this.justify()}`]: true,
    [`empty-state--${this.size()}`]: true,
  }));

  protected readonly containerStyle = computed(() => {
    const styles: Record<string, string> = {};

    const bgColor = this.bgColor();
    if (bgColor) {
      styles['background-color'] = bgColor;
    }

    const color = this.color();
    if (color) {
      styles['color'] = color;
    }

    const height = this.height();
    if (height) {
      styles['height'] = typeof height === 'number' ? `${height}px` : height;
    }

    const width = this.width();
    if (width) {
      styles['width'] = typeof width === 'number' ? `${width}px` : width;
    }

    return styles;
  });

  protected readonly mediaSize = computed(() => {
    if (this.image()) {
      switch (this.size()) {
        case 'small':
          return 120;
        case 'large':
          return 300;
        default:
          return 200;
      }
    } else {
      switch (this.size()) {
        case 'small':
          return 48;
        case 'large':
          return 120;
        default:
          return 96;
      }
    }
  });

  protected readonly hasMedia = computed(() => !!(this.image() || this.icon()));

  protected readonly hasActions = computed(() => !!this.actionText());

  protected onActionClick(event: Event): void {
    if (!this.disabled()) {
      this.actionClick.emit(event);
    }
  }
}
