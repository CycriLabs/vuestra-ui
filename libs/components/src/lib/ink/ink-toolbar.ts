import {
  Component,
  computed,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { Button } from '../button';
import { Icon } from '../icon';
import { PopoverModule } from '../popover';
import { Tooltip } from '../tooltip';
import { InkPen } from './ink-types';
import {
  HIGHLIGHTER_COLORS,
  HIGHLIGHTER_WIDTHS,
  INK_COLORS,
  InkPreferences,
  InkTool,
  PEN_WIDTHS,
  StylusMode,
} from './ink-preferences';

const TOOL_ICONS: Record<InkTool, string> = {
  select: 'arrow_selector_tool',
  hand: 'pan_tool',
  text: 'title',
  pen: 'stylus_note',
  highlighter: 'ink_highlighter',
  eraser: 'ink_eraser',
};

const STYLUS_MODES: StylusMode[] = ['auto', 'on', 'off'];

/**
 * Tool switcher for ink surfaces. Selecting the already active pen opens its
 * color and width options.
 */
@Component({
  selector: 'ink-toolbar',
  imports: [TranslocoDirective, Button, Icon, PopoverModule, Tooltip],
  template: `
    <ng-container *transloco="let t; prefix: 'ink'">
      @for (option of tools(); track option) {
        @if (option === 'pen' || option === 'highlighter') {
          <button
            eamxButton
            size="icon-s"
            [attr.aria-label]="t(option)"
            [attr.aria-pressed]="tool() === option"
            [class.bg-primary-subtle]="tool() === option"
            [eamxPopoverTriggerData]="option"
            [eamxPopoverTriggerFor]="tool() === option ? penOptions : null"
            [eamxTooltip]="t(option) + ' (' + shortcut(option) + ')'"
            [variant]="tool() === option ? 'secondary' : 'none'"
            (click)="select(option)"
          >
            <eamx-icon size="s" [color]="penColor(option)">{{
              icon(option)
            }}</eamx-icon>
          </button>
        } @else {
          <button
            eamxButton
            size="icon-s"
            [attr.aria-label]="t(option)"
            [attr.aria-pressed]="tool() === option"
            [eamxTooltip]="t(option) + ' (' + shortcut(option) + ')'"
            [variant]="tool() === option ? 'secondary' : 'none'"
            (click)="select(option)"
          >
            <eamx-icon size="s">{{ icon(option) }}</eamx-icon>
          </button>
        }
      }

      @if (showHistory()) {
        <span class="bg-border mx-1 h-5 w-px"></span>
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('undo')"
          [disabled]="!canUndo()"
          [eamxTooltip]="t('undo') + ' (Ctrl+Z)'"
          (click)="undo.emit()"
        >
          <eamx-icon size="s">undo</eamx-icon>
        </button>
        <button
          eamxButton
          size="icon-s"
          variant="none"
          [attr.aria-label]="t('redo')"
          [disabled]="!canRedo()"
          [eamxTooltip]="t('redo') + ' (Ctrl+Shift+Z)'"
          (click)="redo.emit()"
        >
          <eamx-icon size="s">redo</eamx-icon>
        </button>
      }

      <ng-template #penOptions let-pen let-popoverRef="popoverRef">
        <div class="flex w-56 flex-col gap-3 p-3">
          <div class="flex flex-wrap gap-2">
            @for (color of colors(pen); track color) {
              <button
                class="size-7 rounded-full border-2"
                type="button"
                [attr.aria-label]="
                  color === 'currentColor' ? t('color-default') : color
                "
                [class.border-primary]="isColor(pen, color)"
                [class.border-transparent]="!isColor(pen, color)"
                [style.background]="swatch(color)"
                (click)="setColor(pen, color)"
              ></button>
            }
          </div>
          <div class="flex items-center gap-2">
            @for (width of widths(pen); track width) {
              <button
                class="flex size-8 items-center justify-center rounded-md"
                type="button"
                [attr.aria-label]="t('width', { width })"
                [class.bg-primary-subtle]="isWidth(pen, width)"
                (click)="setWidth(pen, width)"
              >
                <span
                  class="rounded-full bg-current"
                  [style.height.px]="dotSize(pen, width)"
                  [style.width.px]="dotSize(pen, width)"
                ></span>
              </button>
            }
          </div>
          <div class="flex flex-col gap-1">
            <span class="eamx-text-muted-xs">{{ t('stylus-mode') }}</span>
            <div class="flex gap-1">
              @for (mode of stylusModes; track mode) {
                <button
                  eamxButton
                  size="sm"
                  [variant]="
                    preferences.stylusMode() === mode ? 'secondary' : 'outline'
                  "
                  (click)="preferences.stylusMode.set(mode)"
                >
                  {{ t('stylus-' + mode) }}
                </button>
              }
            </div>
          </div>
          <button
            eamxButton
            size="sm"
            variant="none"
            (click)="popoverRef.close()"
          >
            {{ t('done') }}
          </button>
        </div>
      </ng-template>
    </ng-container>
  `,
  host: {
    class: 'flex items-center gap-0.5',
    role: 'toolbar',
  },
})
export class InkToolbar {
  readonly tools = input<InkTool[]>(['select', 'pen', 'highlighter', 'eraser']);
  readonly tool = model<InkTool>('select');
  readonly showHistory = input(true);
  readonly canUndo = input(false);
  readonly canRedo = input(false);

  readonly undo = output<void>();
  readonly redo = output<void>();

  protected readonly preferences = inject(InkPreferences);
  protected readonly stylusModes = STYLUS_MODES;
  private readonly shortcuts = computed(() =>
    Object.fromEntries(this.tools().map((t, i) => [t, `${i + 1}`]))
  );

  protected icon(tool: InkTool) {
    return TOOL_ICONS[tool];
  }

  protected shortcut(tool: InkTool) {
    return this.shortcuts()[tool] ?? '';
  }

  protected select(tool: InkTool) {
    this.tool.set(tool);
  }

  protected penColor(pen: InkPen) {
    const color = this.preferences.settingsFor(pen).color;
    return color === 'currentColor' ? undefined : color;
  }

  protected colors(pen: InkPen) {
    return pen === 'highlighter' ? HIGHLIGHTER_COLORS : INK_COLORS;
  }

  protected widths(pen: InkPen) {
    return pen === 'highlighter' ? HIGHLIGHTER_WIDTHS : PEN_WIDTHS;
  }

  protected isColor(pen: InkPen, color: string) {
    return this.preferences.settingsFor(pen).color === color;
  }

  protected isWidth(pen: InkPen, width: number) {
    return this.preferences.settingsFor(pen).width === width;
  }

  protected setColor(pen: InkPen, color: string) {
    this.preferences.update(pen, { color });
  }

  protected setWidth(pen: InkPen, width: number) {
    this.preferences.update(pen, { width });
  }

  protected swatch(color: string) {
    return color === 'currentColor' ? 'var(--eamx-foreground)' : color;
  }

  protected dotSize(pen: InkPen, width: number) {
    return pen === 'highlighter' ? width * 0.8 : width * 2.5;
  }
}
