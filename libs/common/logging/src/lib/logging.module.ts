import { ModuleWithProviders, NgModule } from '@angular/core';
import { defaultConfig, LoggingConfiguration } from './configuration';
import { ConsoleLogger } from './console-logger.service';
import { Logger } from './logger';

@NgModule({})
export class LoggingModule {
  static forRoot(
    config?: Partial<LoggingConfiguration> | null | undefined
  ): ModuleWithProviders<LoggingModule> {
    return {
      ngModule: LoggingModule,
      providers: [
        {
          provide: LoggingConfiguration,
          useValue: Object.assign({}, defaultConfig, config),
        },
        { provide: Logger, useClass: ConsoleLogger },
      ],
    };
  }
}
