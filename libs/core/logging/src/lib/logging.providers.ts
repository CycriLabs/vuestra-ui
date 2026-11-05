import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
} from '@angular/core';
import { LoggingConfiguration, defaultConfig } from './configuration';
import { ConsoleLogTarget } from './console-log-target';
import { LogTarget } from './log-target';
import { Logger } from './logger';

export const LOG_TARGET = new InjectionToken<LogTarget[]>(
  '[@vuestra/core/logger] Log target',
  {
    providedIn: 'root',
    factory: () => [new ConsoleLogTarget()],
  }
);

export function provideLogging(
  config?: Partial<LoggingConfiguration> | null | undefined
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: LoggingConfiguration,
      useValue: Object.assign({}, defaultConfig, config),
    },
    Logger,
  ]);
}
