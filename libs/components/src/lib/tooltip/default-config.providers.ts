import { InjectionToken, type ValueProvider, inject } from '@angular/core';

export type TooltipSide = 'top' | 'right' | 'bottom' | 'left';

export interface TooltipConfig {
  /** Preferred side of the trigger the tooltip is rendered on. */
  side: TooltipSide;
  /** Delay in ms before the tooltip is shown on hover. */
  showDelay: number;
  /** Delay in ms before the tooltip is hidden after the pointer left. */
  hideDelay: number;
  /** Distance in px between the trigger and the tooltip. */
  offset: number;
}

const defaultConfig: TooltipConfig = {
  side: 'top',
  showDelay: 200,
  hideDelay: 0,
  offset: 8,
};

const TooltipConfigToken = new InjectionToken<TooltipConfig>(
  '[@vuestra/components/tooltip] Configuration'
);

export function provideTooltipConfig(
  config: Partial<TooltipConfig>
): ValueProvider {
  return {
    provide: TooltipConfigToken,
    useValue: { ...defaultConfig, ...config },
  };
}

export function injectTooltipConfig(): TooltipConfig {
  return inject(TooltipConfigToken, { optional: true }) ?? defaultConfig;
}
