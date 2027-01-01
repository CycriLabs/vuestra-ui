import { NgComponentOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  resource,
  viewChild,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import { CardImports } from '@vuestra/components/card';
import { Dialog } from '@vuestra/components/dialog';
import { Icon } from '@vuestra/components/icon';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import {
  WIDGET_DEFINITIONS,
  WidgetConfig,
  WidgetFrame,
} from '@vuestra/dashboard/widgets';
import { GridItemHTMLElement } from 'gridstack';
import { BaseWidget } from 'gridstack/dist/angular';
import { DashboardStore, WIDGET_HANDLE_CLASS } from './dashboard.store';
import {
  WidgetSettingsData,
  WidgetSettingsDialog,
} from './widget-settings-dialog';
import { WidgetTitle } from './widget-title';

const NO_CONFIG: WidgetConfig = {};

/**
 * An item of the grid: the frame of a widget with the component of its type,
 * which is loaded on demand. This is the only component the grid knows; it
 * creates the host and sets the inputs from the `props` of the item.
 */
@Component({
  selector: 'widget-host',
  imports: [
    NgComponentOutlet,
    Button,
    CardImports,
    Icon,
    SkeletonDirective,
    TranslocoDirective,
    WidgetTitle,
  ],
  template: `
    <vx-card class="h-full" flush>
      <!-- the grid looks for the handle right after creating the host, so it
      must not depend on a condition or on translations -->
      <div
        class="${WIDGET_HANDLE_CLASS} flex shrink-0 items-center gap-2 border-b px-4 py-2"
        [class.cursor-move]="editMode()"
      >
        <vx-icon aria-hidden="true" class="text-muted-foreground" size="s">
          {{ definition()?.icon ?? 'extension_off' }}
        </vx-icon>
        <ng-container *transloco="let t; prefix: 'dashboards.widget'">
          <vx-card-title class="min-w-0 flex-1 truncate">
            @if (definition(); as definition) {
              <widget-title [definition]="definition" />
            } @else {
              {{ t('unknown') }}
            }
          </vx-card-title>
          @if (editMode()) {
            @if (definition()?.loadSettings) {
              <button
                #settingsButton
                size="icon-xs"
                type="button"
                variant="none"
                vxButton
                [attr.aria-label]="t('settings')"
                [disabled]="saving()"
                [title]="t('settings')"
                (click)="openSettings()"
              >
                <vx-icon aria-hidden="true" size="s">settings</vx-icon>
              </button>
            }
            <button
              size="icon-xs"
              type="button"
              variant="none"
              vxButton
              [attr.aria-label]="t('remove')"
              [title]="t('remove')"
              (click)="onRemove()"
            >
              <vx-icon aria-hidden="true" size="s">delete</vx-icon>
            </button>
          }
        </ng-container>
      </div>

      <div class="min-h-0 flex-1 overflow-auto">
        <ng-container *transloco="let t; prefix: 'dashboards.widget'">
          @if (!definition()) {
            <div class="text-muted-foreground p-4 text-sm">
              <p>{{ t('unknownText') }}</p>
              <p class="break-all">{{ t('type', { type: type() }) }}</p>
            </div>
          } @else if (component.hasValue()) {
            <ng-container
              *ngComponentOutlet="
                component.value();
                inputs: { config: config() }
              "
            />
          } @else if (component.error()) {
            <div class="flex flex-col items-start gap-3 p-4 text-sm">
              <p class="text-destructive" role="alert">{{ t('loadError') }}</p>
              <button
                size="sm"
                variant="outline"
                vxButton
                (click)="component.reload()"
              >
                {{ t('retry') }}
              </button>
            </div>
          } @else {
            <div class="p-4">
              <div *vxSkeleton="true; height: '32px'"></div>
            </div>
          }
        </ng-container>
      </div>
    </vx-card>
  `,
  providers: [{ provide: WidgetFrame, useExisting: WidgetHost }],
  host: { class: 'block h-full' },
})
export class WidgetHost extends BaseWidget implements WidgetFrame {
  readonly widgetId = input('');
  readonly type = input('');

  private readonly store = inject(DashboardStore);
  private readonly definitions = inject(WIDGET_DEFINITIONS);
  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly dialog = inject(Dialog);
  private readonly injector = inject(Injector);
  private readonly settingsButton = viewChild('settingsButton', {
    read: ElementRef<HTMLElement>,
  });

  protected readonly editMode = this.store.editMode;
  protected readonly saving = this.store.saving;
  /** From the draft, as the item of the grid keeps the values it started with. */
  protected readonly config = computed(
    () =>
      this.store
        .workingDraft()
        .widgets?.find(({ id }) => id === this.widgetId())?.config ?? NO_CONFIG
  );
  protected readonly definition = computed(() =>
    this.definitions.find(({ type }) => type === this.type())
  );
  protected readonly component = resource({
    params: () => this.definition(),
    loader: ({ params }) => params.load(),
  });

  constructor() {
    super();
    // gridstack skips items that are not visible yet when it sets up dragging
    // and resizing, and its Angular wrapper does not catch up on it
    afterNextRender(() => {
      const item = this.gridItem();
      item?.gridstackNode?.grid?.prepareDragDrop(item);
    });
  }

  openSettings() {
    const definition = this.definition();
    // saving replaces the draft, and with it the ID of a new widget
    if (!definition?.loadSettings || this.saving()) {
      return;
    }
    if (!this.editMode()) {
      this.editMode.set(true);
    }

    this.dialog
      .open<WidgetConfig, WidgetSettingsData>(WidgetSettingsDialog, {
        data: { definition, config: this.config() },
        width: '480px',
        // the settings are still loading when the dialog opens
        autoFocus: 'dialog',
      })
      .closed.subscribe(config => {
        if (config) {
          this.store.configureWidget(this.widgetId(), config);
          this.focusSettingsButton();
        }
      });
  }

  /** The button in the widget that opened the dialog can be gone by now. */
  private focusSettingsButton() {
    afterNextRender(() => this.settingsButton()?.nativeElement.focus(), {
      injector: this.injector,
    });
  }

  protected onRemove() {
    const item = this.gridItem();
    // first from the draft, because the grid then reports the moved neighbours
    this.store.removeWidget(this.widgetId());
    if (item) {
      item.gridstackNode?.grid?.removeWidget(item);
    }
  }

  private gridItem() {
    return this.elementRef.nativeElement.closest<GridItemHTMLElement>(
      '.grid-stack-item'
    );
  }
}
