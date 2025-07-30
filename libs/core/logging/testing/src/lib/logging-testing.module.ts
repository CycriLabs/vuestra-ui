import { NgModule } from '@angular/core';
import {
  LOG_TARGET,
  LoggingLevel,
  MemoryLogTarget,
  provideLogging,
} from '@eam-js/core/logging';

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
