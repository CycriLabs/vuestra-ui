import {
  Component,
  effect,
  inject,
  inputBinding,
  outputBinding,
  resource,
  signal,
  untracked,
  viewChild,
  ViewContainerRef,
} from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  DIALOG_DATA,
  DialogImports,
  DialogRef,
} from '@vuestra/components/dialog';
import { SkeletonDirective } from '@vuestra/components/skeleton';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { WidgetConfig, WidgetDefinition } from '@vuestra/dashboard/widgets';
import { WidgetTitle } from './widget-title';

export interface WidgetSettingsData {
  definition: WidgetDefinition;
  config: WidgetConfig;
}

/**
 * Shows the component for the settings of a widget, which is loaded on demand.
 * Closes with the new settings, or with `undefined` if it is cancelled.
 */
@Component({
  selector: 'widget-settings-dialog',
  imports: [
    Button,
    DialogImports,
    SkeletonDirective,
    TranslocoDirective,
    WidgetTitle,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'dashboards.widget'">
      <h2 icon="settings" vx-dialog-title>
        {{ t('settings') }}: <widget-title [definition]="data.definition" />
      </h2>

      <div vx-dialog-content>
        @if (component.error()) {
          <div class="flex flex-col items-start gap-3 text-sm">
            <p class="text-destructive" role="alert">
              {{ t('settingsLoadError') }}
            </p>
            <button
              size="sm"
              type="button"
              variant="outline"
              vxButton
              (click)="component.reload()"
            >
              {{ t('retry') }}
            </button>
          </div>
        } @else if (component.isLoading()) {
          <div *vxSkeleton="true; height: '32px'"></div>
        }
        <ng-container #outlet />
      </div>

      <div align="end" vx-dialog-actions>
        <button
          type="button"
          variant="outline"
          vxButton
          (click)="dialogRef.close()"
        >
          {{ t('cancel') }}
        </button>
        <button
          type="button"
          vxButton
          [disabled]="!config()"
          (click)="dialogRef.close(config())"
        >
          {{ t('apply') }}
        </button>
      </div>
    </ng-container>
  `,
})
export class WidgetSettingsDialog {
  protected readonly data = inject<WidgetSettingsData>(DIALOG_DATA);
  protected readonly dialogRef = inject<DialogRef<WidgetConfig>>(DialogRef);

  private readonly outlet = viewChild('outlet', { read: ViewContainerRef });

  protected readonly component = resource({
    loader: async () => this.data.definition.loadSettings?.(),
  });
  /** The new settings; there is nothing to apply before the first change. */
  protected readonly config = signal<WidgetConfig | undefined>(undefined);

  constructor() {
    // not with `ngComponentOutlet`, because it cannot listen to outputs
    effect(() => {
      const outlet = this.outlet();
      const component = this.component.hasValue()
        ? this.component.value()
        : undefined;
      if (outlet && component) {
        untracked(() =>
          outlet.createComponent(component, {
            bindings: [
              inputBinding('config', () => this.data.config),
              outputBinding<WidgetConfig>('configChange', config =>
                this.config.set(config)
              ),
            ],
          })
        );
      }
    });
  }
}
