import {
  inject,
  InjectionToken,
  Provider,
  signal,
  WritableSignal,
} from '@angular/core';
import { EnvironmentConfig } from './environment-config';

export const ENVIRONMENT_CONFIG = new InjectionToken<
  WritableSignal<EnvironmentConfig>
>('[@vuestra/core/environment-config] Configuration');

/**
 * Provides the environment configuration to the application. This function can
 * be used in the application's main module to provide the environment
 * configuration to the application.
 *
 * @param config The environment configuration to provide.
 * @returns A provider for the environment configuration.
 */
export function provideEnvironmentConfig(config: EnvironmentConfig): Provider {
  return {
    provide: ENVIRONMENT_CONFIG,
    useValue: signal(config),
  };
}

/**
 * Helper function to inject the environment configuration from the DI.
 *
 * @returns The environment configuration provided in the DI.
 */
export function injectEnvironmentConfig(): WritableSignal<EnvironmentConfig> {
  return inject(ENVIRONMENT_CONFIG);
}
