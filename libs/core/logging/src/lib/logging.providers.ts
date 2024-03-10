import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { LoggingConfiguration, defaultConfig } from './configuration';
import { ConsoleLogger } from './console-logger.service';
import { Logger } from './logger';

export function provideLogging(
  config?: Partial<LoggingConfiguration> | null | undefined
): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: LoggingConfiguration,
      useValue: Object.assign({}, defaultConfig, config),
    },
    { provide: Logger, useClass: ConsoleLogger },
  ]);
}
