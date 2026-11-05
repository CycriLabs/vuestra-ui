import { InjectionToken, type ValueProvider, inject } from '@angular/core';
import type { ButtonVariants } from './button';

export interface ButtonConfig {
  variant: ButtonVariants['variant'];
  size: ButtonVariants['size'];
}

const defaultConfig: ButtonConfig = {
  variant: 'default',
  size: 'default',
};

const ButtonConfigToken = new InjectionToken<ButtonConfig>(
  '[@vuestra/components/button] Configuration'
);

export function provideButtonConfig(
  config: Partial<ButtonConfig>
): ValueProvider {
  return {
    provide: ButtonConfigToken,
    useValue: { ...defaultConfig, ...config },
  };
}

export function injectButtonConfig(): ButtonConfig {
  return inject(ButtonConfigToken, { optional: true }) ?? defaultConfig;
}
