import { NgModule } from '@angular/core';
import {
  LOG_TARGET,
  LoggingLevel,
  MemoryLogTarget,
  provideLogging,
} from '@vuestra/core/logging';

/**
 * Logging testing module that provides a mock logger for testing purposes.
 *
 * @deprecated Use provideLoggerTesting from 'logging/testing' instead.
 */
@NgModule({
  providers: [
    provideLogging({
      level: LoggingLevel.TRACE,
      details: true,
    }),
    {
      provide: LOG_TARGET,
      useClass: MemoryLogTarget,
      multi: true,
    },
  ],
})
export class LoggingTestingModule {}
