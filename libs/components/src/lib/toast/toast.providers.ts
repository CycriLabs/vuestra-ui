import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';

export interface ToastConfig {
  /**
   * Time in milliseconds after which a toast is dismissed automatically.
   * A value of 0 disables automatic dismissal.
   */
  duration: number;
}

const TOAST_DEFAULT_CONFIG: ToastConfig = {
  duration: 5000,
};

export const TOAST_CONFIG = new InjectionToken<ToastConfig>('TOAST_CONFIG', {
  factory: () => TOAST_DEFAULT_CONFIG,
});

export function provideToast(
  config?: Partial<ToastConfig>
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: TOAST_CONFIG,
      useValue: { ...TOAST_DEFAULT_CONFIG, ...config },
    },
  ]);
}
